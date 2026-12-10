import { STORE_CONFIG } from '../config/store';
import { formatShoeSize, SizeSystem, ThemeMode } from '../context/PreferencesContext';
import {
  ALL_SIZES,
  BRANDS,
  CATEGORIES,
  getEffectivePrice,
  PRODUCTS,
} from '../data/products';
import { OrderConfirmation, Product, ShoeCategory } from '../types/product';
import { getStorageItem, STORAGE_KEYS } from './localStorage';

export interface SupportBotPrefs {
  preferredSize: number | null;
  preferredCategory: ShoeCategory | 'All';
  maxBudget: number | null;
}

export const DEFAULT_SUPPORT_PREFS: SupportBotPrefs = {
  preferredSize: null,
  preferredCategory: 'All',
  maxBudget: null,
};

export interface SupportActionLink {
  label: string;
  to?: string;
  action?: 'open_cart' | 'open_prefs';
}

export interface BotCartAction {
  type: 'add' | 'none';
  productId?: string;
  size?: number;
  colorName?: string;
  quantity?: number;
}

export interface SupportBotResponse {
  text: string;
  productIds?: string[];
  suggestedPrompts?: string[];
  actionLinks?: SupportActionLink[];
  cartAction?: BotCartAction;
  updatedPrefs?: Partial<SupportBotPrefs> & {
    sizeSystem?: SizeSystem;
    theme?: ThemeMode;
  };
}

export interface BotCartSnapshot {
  items: {
    name: string;
    size: number;
    colorName: string;
    quantity: number;
    lineTotal: number;
  }[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
}

interface BotContextInput {
  query: string;
  prefs: SupportBotPrefs;
  sizeSystem: SizeSystem;
  cart: BotCartSnapshot;
  personaName?: 'LILIAC' | 'SOLEX Concierge';
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'was',
  'were',
  'do',
  'does',
  'did',
  'you',
  'your',
  'have',
  'has',
  'got',
  'any',
  'some',
  'for',
  'in',
  'on',
  'at',
  'to',
  'of',
  'with',
  'and',
  'or',
  'me',
  'my',
  'i',
  'can',
  'what',
  'which',
  'how',
  'much',
  'many',
  'tell',
  'show',
  'find',
  'looking',
  'want',
  'need',
  'please',
  'shoe',
  'shoes',
  'sneaker',
  'sneakers',
  'pair',
  'pairs',
  'about',
  'price',
  'cost',
  'size',
  'sizes',
  'color',
  'colors',
  'available',
  'availability',
  'stock',
  'add',
  'put',
  'cart',
  'bag',
]);

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\w\s$.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRequestedSize(text: string): { usSize: number | null; explicitSystem?: SizeSystem } {
  const euMatch = text.match(/\beu\s*(\d{2}(?:\.5)?)\b/i);
  if (euMatch) {
    const euVal = parseFloat(euMatch[1]);
    if (euVal >= 38 && euVal <= 47) {
      const approxUs = Math.round((euVal - 33) * 2) / 2;
      return { usSize: approxUs, explicitSystem: 'EU' };
    }
  }

  const usMatch = text.match(/\b(?:us\s*|size\s*)(\d{1,2}(?:\.5)?)\b/i);
  if (usMatch) {
    const val = parseFloat(usMatch[1]);
    if (val >= 5 && val <= 15) {
      return { usSize: val, explicitSystem: 'US' };
    }
    if (val >= 38 && val <= 47) {
      const approxUs = Math.round((val - 33) * 2) / 2;
      return { usSize: approxUs, explicitSystem: 'EU' };
    }
  }

  return { usSize: null };
}

function detectCategory(text: string): ShoeCategory | null {
  if (/\b(run|running|runner|marathon|jog|jogging|trail|road)\b/.test(text)) return 'Running';
  if (/\b(lifestyle|casual|street|streetwear|everyday|leather|walking|classic|court\s*84|monochrome)\b/.test(text)) {
    return 'Lifestyle';
  }
  if (/\b(basketball|hoops|bball|hardwood|dunk|nba)\b/.test(text)) return 'Basketball';
  if (/\b(train|training|trainer|gym|crossfit|workout|lift|lifting|turf|hiit)\b/.test(text)) {
    return 'Training';
  }
  return null;
}

function detectBrand(text: string): string | null {
  for (const brand of BRANDS) {
    if (text.includes(brand.toLowerCase())) return brand;
  }
  if (text.includes('solex')) return 'SOLEX';
  return null;
}

function detectColorKeyword(text: string): string | null {
  const colorTerms = [
    'black',
    'obsidian',
    'onyx',
    'charcoal',
    'anthracite',
    'white',
    'chalk',
    'ivory',
    'bone',
    'gray',
    'grey',
    'slate',
    'graphite',
    'silver',
    'orange',
    'ember',
    'volt',
    'espresso',
    'brown',
    'tan',
    'sand',
  ];
  for (const term of colorTerms) {
    if (new RegExp(`\\b${term}\\b`, 'i').test(text)) {
      return term === 'grey' ? 'gray' : term;
    }
  }
  return null;
}

function productMatchesColor(product: Product, colorTerm: string): boolean {
  const aliases: Record<string, string[]> = {
    black: ['black', 'obsidian', 'onyx', 'midnight'],
    charcoal: ['charcoal', 'anthracite'],
    white: ['white', 'chalk', 'ivory', 'bone', 'mist', 'arctic'],
    gray: ['gray', 'grey', 'slate', 'graphite', 'pewter', 'stone', 'silver', 'steel', 'ash'],
    orange: ['orange', 'ember', 'amber', 'clay', 'terracotta', 'volt', 'signal'],
    brown: ['espresso', 'brown', 'sand', 'dune', 'tan', 'earth'],
  };
  const group = aliases[colorTerm] ?? [colorTerm];
  return product.availableColors.some((c) => {
    const lower = c.name.toLowerCase();
    return group.some((word) => lower.includes(word));
  });
}

function findBestProductMatch(text: string): { product: Product; score: number } | null {
  const tokens = text
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  let best: { product: Product; score: number } | null = null;

  for (const product of PRODUCTS) {
    const nameLower = product.name.toLowerCase();
    const idLower = product.id.toLowerCase();
    let score = 0;

    if (text.includes(nameLower)) {
      score += 100;
    } else if (text.includes(idLower)) {
      score += 95;
    } else {
      const nameWords = nameLower.split(/\s+/).filter((w) => w.length >= 2);
      let matchedWords = 0;
      for (const nw of nameWords) {
        if (tokens.some((t) => t === nw || (t.length >= 4 && nw.includes(t)))) {
          matchedWords += 1;
        }
      }
      if (matchedWords >= 2) {
        score += matchedWords * 25;
      } else if (matchedWords === 1 && nameWords.length <= 2) {
        score += 20;
      } else if (matchedWords === 1) {
        const matchedDistinctive = nameWords.some(
          (nw) =>
            nw.length >= 5 &&
            !['pro', 'low', 'mid', 'high', 'max', 'air', 'run', 'runner', 'court', 'tempo'].includes(nw) &&
            tokens.includes(nw)
        );
        if (matchedDistinctive) score += 22;
      }
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { product, score };
    }
  }

  return best && best.score >= 20 ? best : null;
}

function formatProductPriceSummary(product: Product): string {
  const effective = getEffectivePrice(product);
  if (product.discountPrice !== null) {
    const save = product.price - product.discountPrice;
    const pct = Math.round((save / product.price) * 100);
    return `$${effective} (on sale from $${product.price} — save $${save} / ${pct}% off)`;
  }
  return `$${effective}`;
}

function formatProductLine(product: Product): string {
  const effective = getEffectivePrice(product);
  const priceText =
    product.discountPrice !== null ? `$${effective} (was $${product.price})` : `$${effective}`;
  const stockText = product.stock <= 10 ? `Only ${product.stock} left` : `${product.stock} in stock`;
  return `• ${product.name} (${product.brand}) — ${priceText} · ${stockText}`;
}

export function generateLocalBotReply({
  query,
  prefs,
  sizeSystem,
  cart,
  personaName = 'SOLEX Concierge',
}: BotContextInput): SupportBotResponse {
  const text = normalizeText(query);

  if (!text) {
    return {
      text: 'Ask me anything about SOLEX—shoes, prices, sizes, colors, cart, orders, or our brand story!',
      suggestedPrompts: [
        'What shoes are on sale?',
        'Running shoes under $170',
        'Check my cart',
      ],
    };
  }

  // 1. Direct Add-to-Cart commands (e.g. "Add Aero Carbon Pro size 10 to cart")
  const isAddToCartIntent = /\b(add|put)\b.*\b(cart|bag)\b|\badd to cart\b|\bbuy\b/i.test(text);
  if (isAddToCartIntent) {
    const matched = findBestProductMatch(text);
    if (matched) {
      const target = matched.product;
      const { usSize } = parseRequestedSize(text);
      const chosenSize =
        usSize && target.availableSizes.includes(usSize)
          ? usSize
          : prefs.preferredSize && target.availableSizes.includes(prefs.preferredSize)
          ? prefs.preferredSize
          : target.availableSizes[Math.floor(target.availableSizes.length / 2)] ??
            target.availableSizes[0];

      const colorKw = detectColorKeyword(text);
      const matchedColor =
        (colorKw
          ? target.availableColors.find((c) => c.name.toLowerCase().includes(colorKw))
          : undefined) ?? target.availableColors[0];

      const qtyMatch = text.match(/\b(\d)\s*(?:pair|pairs|x)\b|\bqty\s*(\d)\b/);
      const quantity = qtyMatch ? Math.min(5, Math.max(1, parseInt(qtyMatch[1] || qtyMatch[2], 10))) : 1;

      const sizeUnavailableNote =
        usSize !== null && !target.availableSizes.includes(usSize)
          ? ` (Note: ${formatShoeSize(usSize, sizeSystem)} wasn't available, so I selected ${formatShoeSize(chosenSize, sizeSystem)}.)`
          : '';

      return {
        text: `Added ${target.name} (${formatShoeSize(chosenSize, sizeSystem)}, ${
          matchedColor.name
        }) × ${quantity} to your shopping cart for $${getEffectivePrice(target) * quantity}!${sizeUnavailableNote}`,
        cartAction: {
          type: 'add',
          productId: target.id,
          size: chosenSize,
          colorName: matchedColor.name,
          quantity,
        },
        actionLinks: [
          { label: 'Open Cart Drawer', action: 'open_cart' },
          { label: 'Go to Checkout', to: '/checkout' },
        ],
        suggestedPrompts: ['Check my cart', 'What else is on sale?', 'Shipping details'],
      };
    }
  }

  // 2. Theme & Size System / Preference Updates (Persisted in LocalStorage)
  if (/\b(dark mode|dark theme|switch to dark|use dark)\b/.test(text)) {
    return {
      text: 'Switched the website to Dark Mode and saved your preference in LocalStorage.',
      updatedPrefs: { theme: 'dark' },
      suggestedPrompts: ['Switch to EU sizes', 'What shoes are on sale?'],
    };
  }

  if (/\b(light mode|light theme|switch to light|use light)\b/.test(text)) {
    return {
      text: 'Switched the website to Light Mode and saved your preference in LocalStorage.',
      updatedPrefs: { theme: 'light' },
      suggestedPrompts: ['Switch back to dark mode', 'Show featured shoes'],
    };
  }

  const prefSizeIntent = text.match(
    /\b(?:my size is|i wear|save(?: my)? size|set(?: my)? size(?: to)?)\s*(?:us|eu)?\s*(\d{1,2}(?:\.5)?)\b/i
  );
  if (prefSizeIntent) {
    const rawNum = parseFloat(prefSizeIntent[1]);
    const isExplicitEu = /\beu\b/i.test(text);
    const usSize =
      isExplicitEu || rawNum >= 37 ? Math.round((rawNum - 33) * 2) / 2 : rawNum;
    const matchingCount = PRODUCTS.filter((p) => p.availableSizes.includes(usSize)).length;
    const targetSystem: SizeSystem = isExplicitEu || rawNum >= 37 ? 'EU' : sizeSystem;

    if (matchingCount > 0) {
      const sampleIds = PRODUCTS.filter((p) => p.availableSizes.includes(usSize))
        .slice(0, 3)
        .map((p) => p.id);
      return {
        text: `Saved! Your preferred size is now ${formatShoeSize(
          usSize,
          targetSystem
        )} (US ${usSize}) in LocalStorage. I found ${matchingCount} styles available in your size:`,
        productIds: sampleIds,
        updatedPrefs: {
          preferredSize: usSize,
          ...(isExplicitEu ? { sizeSystem: 'EU' } : {}),
        },
        suggestedPrompts: [
          `Running shoes in ${formatShoeSize(usSize, targetSystem)}`,
          `Shoes on sale in ${formatShoeSize(usSize, targetSystem)}`,
          'Clear my saved size',
        ],
      };
    }

    return {
      text: `We carry sizes US ${ALL_SIZES[0]} to US ${
        ALL_SIZES[ALL_SIZES.length - 1]
      } (EU ${Math.round(ALL_SIZES[0] + 33)}–${Math.round(
        ALL_SIZES[ALL_SIZES.length - 1] + 33
      )}). Try saving a size within that range!`,
    };
  }

  if (/\b(clear|reset|remove)\b.*\b(size|preference|preferences)\b/.test(text)) {
    return {
      text: 'Your saved shoe size and category preferences have been cleared from LocalStorage.',
      updatedPrefs: {
        preferredSize: null,
        preferredCategory: 'All',
        maxBudget: null,
      },
      suggestedPrompts: ['Browse all categories', 'Best sellers', 'What shoes are on sale?'],
    };
  }

  if (/\b(switch to|use|change to)\s*(eu|european)\b/.test(text)) {
    return {
      text: 'Switched all size displays across the website to EU sizing (saved in LocalStorage).',
      updatedPrefs: { sizeSystem: 'EU' },
      suggestedPrompts: ['Size conversion guide', 'Show featured shoes'],
    };
  }

  if (/\b(switch to|use|change to)\s*(us|american)\b/.test(text)) {
    return {
      text: 'Switched all size displays across the website to US sizing (saved in LocalStorage).',
      updatedPrefs: { sizeSystem: 'US' },
      suggestedPrompts: ['Size conversion guide', 'Show featured shoes'],
    };
  }

  const prefCategoryIntent = text.match(
    /\b(?:i prefer|i like|favorite category|set category)\b.*\b(running|lifestyle|basketball|training)\b/i
  );
  if (prefCategoryIntent) {
    const cat = detectCategory(prefCategoryIntent[1]) ?? 'All';
    if (cat !== 'All') {
      const topMatches = PRODUCTS.filter((p) => p.category === cat).slice(0, 3);
      return {
        text: `Saved ${cat} as your preferred category in LocalStorage! Here are top ${cat} models right now:`,
        productIds: topMatches.map((p) => p.id),
        updatedPrefs: { preferredCategory: cat },
        actionLinks: [{ label: `Shop All ${cat}`, to: `/shop?category=${cat}` }],
      };
    }
  }

  // 3. Wishlist & Recently Viewed (reads live LocalStorage state!)
  if (/\b(wishlist|wish list|saved items|saved shoes|favorites|favourites)\b/.test(text)) {
    const wishlistIds = getStorageItem<string[]>(STORAGE_KEYS.WISHLIST, []);
    const wishlistProducts = Array.isArray(wishlistIds)
      ? wishlistIds
          .map((id) => PRODUCTS.find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p))
      : [];

    if (wishlistProducts.length === 0) {
      return {
        text: 'Your wishlist is currently empty. Tap the heart icon on any shoe card or product page to save favorites in LocalStorage!',
        actionLinks: [{ label: 'Open Wishlist', to: '/wishlist' }, { label: 'Browse Shop', to: '/shop' }],
        suggestedPrompts: ['Best sellers', 'What shoes are on sale?'],
      };
    }

    return {
      text: `You have ${wishlistProducts.length} saved shoe${
        wishlistProducts.length === 1 ? '' : 's'
      } in your wishlist:\n${wishlistProducts.slice(0, 4).map(formatProductLine).join('\n')}`,
      productIds: wishlistProducts.slice(0, 3).map((p) => p.id),
      actionLinks: [{ label: 'View Wishlist Page', to: '/wishlist' }],
    };
  }

  if (/\b(recently viewed|recent shoes|history|viewed)\b/.test(text)) {
    const recentIds = getStorageItem<string[]>(STORAGE_KEYS.RECENTLY_VIEWED, []);
    const recentProducts = Array.isArray(recentIds)
      ? recentIds
          .map((id) => PRODUCTS.find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p))
      : [];

    if (recentProducts.length === 0) {
      return {
        text: "You haven't opened any shoe detail pages yet. Explore our catalog and your recently viewed pairs will automatically save here!",
        actionLinks: [{ label: 'Explore Catalog', to: '/shop' }],
      };
    }

    return {
      text: `Here are the last ${recentProducts.slice(0, 3).length} shoes you viewed:\n${recentProducts
        .slice(0, 3)
        .map(formatProductLine)
        .join('\n')}`,
      productIds: recentProducts.slice(0, 3).map((p) => p.id),
    };
  }

  // 4. Cart Inspection
  if (/\b(my cart|what s in my cart|whats in my cart|cart total|view cart|in my bag|my bag)\b/.test(text)) {
    if (cart.items.length === 0) {
      const picks = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 2);
      return {
        text: `Your shopping cart is currently empty. Orders $${STORE_CONFIG.freeShippingThreshold}+ qualify for FREE express shipping! Here are two popular picks:`,
        productIds: picks.map((p) => p.id),
        actionLinks: [{ label: 'Browse Shop', to: '/shop' }],
        suggestedPrompts: ['What shoes are on sale?', 'Best running shoes'],
      };
    }

    const lines = cart.items
      .map(
        (i) =>
          `• ${i.name} (${formatShoeSize(i.size, sizeSystem)}, ${i.colorName}) × ${i.quantity} — $${i.lineTotal}`
      )
      .join('\n');
    const freeLeft = Math.max(0, STORE_CONFIG.freeShippingThreshold - cart.subtotal);
    const shippingNote =
      freeLeft === 0
        ? 'Shipping: FREE Express Shipping unlocked!'
        : `Shipping: $${cart.shipping} (add $${freeLeft} more for FREE shipping over $${STORE_CONFIG.freeShippingThreshold})`;

    return {
      text: `You have ${cart.itemCount} item${cart.itemCount === 1 ? '' : 's'} in your cart:\n${lines}\n\nSubtotal: $${cart.subtotal}\n${shippingNote}\nEstimated Total: $${cart.total}`,
      actionLinks: [
        { label: 'Open Cart Drawer', action: 'open_cart' },
        { label: 'Go to Checkout', to: '/checkout' },
      ],
      suggestedPrompts: ['How do I place an order?', 'Return policy'],
    };
  }

  // 5. Orders & Order Tracking
  if (
    /\b(my order|my orders|track order|order status|order history|recent order|where is my order)\b/.test(
      text
    )
  ) {
    const orders = getStorageItem<OrderConfirmation[]>(STORAGE_KEYS.ORDERS, []);
    if (Array.isArray(orders) && orders.length > 0) {
      const latest = orders[0];
      const itemSummary = latest.items
        .map((i) => `${i.name} (${formatShoeSize(i.size, sizeSystem)} × ${i.quantity})`)
        .join(', ');
      return {
        text: `Here is your most recent order (${orders.length} saved in LocalStorage):\n• Order #${latest.orderNumber}\n• Items: ${itemSummary}\n• Total: $${latest.total} (${latest.paymentMethod})\n• Destination: ${latest.city}\n• Status: Confirmed & queued for dispatch (2–4 business days).`,
        actionLinks: [
          { label: 'Go to Checkout', to: '/checkout' },
          { label: 'Contact Support', to: '/contact' },
        ],
        suggestedPrompts: ['Shipping rates & delivery', '30-day return policy'],
      };
    }

    return {
      text: `No orders are saved in this browser yet. Place an order anytime through Checkout or confirm directly via WhatsApp from any Product Details page, Cart, or Checkout.\n• Shipping: $${STORE_CONFIG.shippingFee} flat rate (FREE on orders $${STORE_CONFIG.freeShippingThreshold}+)\n• Payment options: Cash on Delivery, Card on Delivery, or Bank Transfer.`,
      actionLinks: [
        { label: 'Go to Shop', to: '/shop' },
        ...(cart.itemCount > 0 ? [{ label: 'Go to Checkout', to: '/checkout' }] : []),
      ],
      suggestedPrompts: ['Check my cart', 'Shipping & delivery info', 'What shoes are on sale?'],
    };
  }

  if (/\b(how to order|how do i order|whatsapp|payment|pay|checkout|cod|cash on delivery)\b/.test(text)) {
    return {
      text: `Ordering on ${STORE_CONFIG.storeName}:\n1. Pick your shoe, size, and colorway.\n2. Click "Add to Cart" or "Order on WhatsApp" on Product Details, Cart, or Checkout.\n3. Accepted payment methods: Cash on Delivery (COD), Card on Delivery, or Bank Transfer.\n4. Orders $${STORE_CONFIG.freeShippingThreshold}+ ship FREE; orders under $${STORE_CONFIG.freeShippingThreshold} have a $${STORE_CONFIG.shippingFee} flat fee.`,
      actionLinks: [
        ...(cart.itemCount > 0
          ? [{ label: 'Proceed to Checkout', to: '/checkout' }]
          : [{ label: 'Explore Catalog', to: '/shop' }]),
      ],
      suggestedPrompts: ['Check my cart', 'Track my order', 'Return policy'],
    };
  }

  // 6. About Us, Sustainability, Manufacturing, Testimonials, Pages, Newsletter
  if (
    /\b(about|story|mission|vision|who are you|company|made|manufactur|vietnam|italy|sustainab|recycled|chrome|craft|values|lab series)\b/.test(
      text
    )
  ) {
    return {
      text: `About ${STORE_CONFIG.storeName}:\n• Founded by footwear biomechanists & patternmakers blending athletic engineering with architectural minimalism.\n• Craft & Manufacturing: Partner workshops in Vietnam and northern Italy; every midsole compound is wear-tested 400+ miles across asphalt, hardwood, and alpine singletrack.\n• Responsible Materials: Over 68% of knit uppers & heel counters use post-consumer recycled yarns and chrome-free tanneries.\n• Performance Lab Series: Carbon propulsion plates + supercritical foams cut up to 38g per shoe without losing lateral stability.`,
      actionLinks: [{ label: 'Read About Page', to: '/about' }, { label: 'Shop Collection', to: '/shop' }],
      suggestedPrompts: ['Customer reviews', 'Contact SOLEX', 'Best sellers'],
    };
  }

  if (/\b(testimonials?|verified wear|customer reviews?|customers say|verified reviews?|marcus|elena|devon)\b/.test(text)) {
    return {
      text: `Verified Customer Reviews (4.8★ average across 3,400+ pairs):\n• Marcus Vance (Sub-2:55 Marathoner): Shaved 4 minutes off his marathon PR in the Aero Carbon Pro.\n• Elena Rostova (Principal Architect): Logs 12-hour studio walks pain-free in the Atelier Court 84.\n• Devon Brooks (Point Guard): Praises the Ignite Mid X for zero heel slip and instant hardwood bite.`,
      productIds: [
        'strideline-aero-carbon-pro',
        'strideline-atelier-court-84',
        'courtlab-ignite-mid-x',
      ],
      suggestedPrompts: ['About SOLEX', 'What shoes are on sale?'],
    };
  }

  if (/\b(newsletter|dispatch|release alert|email updates|subscribe|early access)\b/.test(text)) {
    const savedPrefs = getStorageItem<{ newsletterEmail?: string | null }>(
      STORAGE_KEYS.PREFERENCES,
      {}
    );
    const subNote = savedPrefs?.newsletterEmail
      ? `You are currently subscribed with ${savedPrefs.newsletterEmail}.`
      : 'Enter your email in the Release Dispatch bar near the bottom of the Home page to subscribe.';
    return {
      text: `SOLEX Release Dispatch gives you early access to limited colorways, restock alerts, and studio wear-test insights.\n${subNote}`,
      actionLinks: [{ label: 'Go to Home Page', to: '/' }],
    };
  }

  if (/\b(pages|navigation|sitemap|what is on this website|website features|what can you do|help)\b/.test(text)) {
    return {
      text: `I know everything across ${STORE_CONFIG.storeName} — with instant LocalStorage responses and zero API keys!\n• Catalog: All ${PRODUCTS.length} shoes across Running, Lifestyle, Basketball & Training.\n• Actions: Ask me to "Add Aero Carbon Pro size 10 to cart", check your cart, wishlist, recently viewed shoes, or recent orders.\n• Pages: Home (/), Shop (/shop), Categories (/categories), Wishlist (/wishlist), Cart (/cart), Checkout (/checkout), About (/about), Contact (/contact).\n• Settings: Say "Switch to EU sizes" or "Dark mode / Light mode" anytime.`,
      actionLinks: [
        { label: 'Shop All Shoes', to: '/shop' },
        { label: 'About Us', to: '/about' },
      ],
      suggestedPrompts: [
        'What shoes are on sale?',
        'About SOLEX',
        'Check my wishlist',
        'Check my cart',
      ],
    };
  }

  // 7. Shipping, Returns, Contact, Sizing Guide
  if (/\b(shipping|delivery|dispatch|arrive|free shipping)\b/.test(text)) {
    const cartNote =
      cart.subtotal >= STORE_CONFIG.freeShippingThreshold
        ? `Your current cart ($${cart.subtotal}) already qualifies for FREE express shipping!`
        : cart.subtotal > 0
        ? `Your cart is at $${cart.subtotal} — add $${STORE_CONFIG.freeShippingThreshold - cart.subtotal} more to unlock FREE shipping.`
        : `Orders $${STORE_CONFIG.freeShippingThreshold}+ automatically unlock FREE express shipping.`;

    return {
      text: `Shipping Details:\n• Free Express Shipping on orders $${STORE_CONFIG.freeShippingThreshold}+\n• Standard Flat Rate under $${STORE_CONFIG.freeShippingThreshold}: $${STORE_CONFIG.shippingFee}\n• Processing & Dispatch: 1–2 business days (2–4 business days delivery)\n\n${cartNote}`,
      suggestedPrompts: ['Return & exchange policy', 'What shoes are on sale?', 'Check my cart'],
    };
  }

  if (/\b(return|returns|refund|exchange|warranty|wear test)\b/.test(text)) {
    return {
      text: `30-Day Wear-Test Guarantee:\n• Run, lift, or commute in your pair for up to 30 days.\n• Free size exchanges on unworn or lightly tested footwear.\n• Reach us at ${STORE_CONFIG.contact.email} or ${STORE_CONFIG.contact.phone} (${STORE_CONFIG.contact.hours}) for return support.`,
      actionLinks: [{ label: 'Contact Support', to: '/contact' }],
      suggestedPrompts: ['Size conversion guide', 'Shipping details'],
    };
  }

  if (/\b(contact|support|email|phone|address|store hours|location|hours|portland)\b/.test(text)) {
    return {
      text: `${STORE_CONFIG.storeName} Studio Contact:\n• Email: ${STORE_CONFIG.contact.email}\n• Phone: ${STORE_CONFIG.contact.phone}\n• Showroom: ${STORE_CONFIG.contact.address}\n• Hours: ${STORE_CONFIG.contact.hours}`,
      actionLinks: [{ label: 'Open Contact Page', to: '/contact' }],
    };
  }

  if (/\b(size guide|sizing|fit|convert|conversion|eu to us|us to eu)\b/.test(text)) {
    const chart = [7, 8, 9, 10, 11, 12]
      .map((us) => `US ${us} = EU ${Math.round(us + 33)}`)
      .join(' · ');
    return {
      text: `Size & Fit Guide (Currently showing ${sizeSystem} sizes):\n${chart}\n\n• Most ${STORE_CONFIG.storeName} silhouettes fit true to size.\n• Save your size anytime by saying "My size is 10" or switch units by saying "Use EU sizes".`,
      suggestedPrompts: ['My size is 10', 'Switch to EU sizes'],
    };
  }

  // 8. Specific Product Match
  const isPluralSearch =
    /\b(under|below|above|over|between|cheapest|budget|sale|deals|best seller|best sellers|new arrival|new arrivals|all|list|categories)\b/.test(
      text
    );
  const specificMatch = findBestProductMatch(text);
  if (specificMatch && !isPluralSearch) {
    const p = specificMatch.product;
    const effective = getEffectivePrice(p);
    const sizesFormatted = p.availableSizes.map((s) => formatShoeSize(s, sizeSystem)).join(', ');
    const colorsFormatted = p.availableColors.map((c) => c.name).join(', ');
    const prefNote =
      prefs.preferredSize !== null
        ? p.availableSizes.includes(prefs.preferredSize)
          ? `Good news: your saved size (${formatShoeSize(prefs.preferredSize, sizeSystem)}) is in stock!`
          : `Note: your saved size (${formatShoeSize(prefs.preferredSize, sizeSystem)}) is currently unavailable for this model.`
        : '';

    if (/\b(price|cost|how much|discount|sale|deal)\b/.test(text)) {
      return {
        text: `${p.name} by ${p.brand} is ${formatProductPriceSummary(
          p
        )}. Currently ${p.stock} pairs in stock across ${p.availableColors.length} colorways.${
          prefNote ? `\n${prefNote}` : ''
        }`,
        productIds: [p.id],
        suggestedPrompts: [
          `What sizes for ${p.name}?`,
          `What colors for ${p.name}?`,
          `Add ${p.name} to cart`,
        ],
      };
    }

    if (/\b(size|sizes|fit)\b/.test(text)) {
      return {
        text: `${p.name} (${p.category}) is available in:\n${sizesFormatted}\n(${p.stock} total pairs in stock).${
          prefNote ? `\n\n${prefNote}` : ''
        }`,
        productIds: [p.id],
        suggestedPrompts: [`What colors for ${p.name}?`, `Add ${p.name} to cart`],
      };
    }

    if (/\b(color|colors|colour|colours|colorway|colorways)\b/.test(text)) {
      return {
        text: `${p.name} comes in ${p.availableColors.length} colorways:\n• ${p.availableColors
          .map((c) => c.name)
          .join('\n• ')}\n\nPrice: $${effective} · ${p.stock} pairs in stock.`,
        productIds: [p.id],
        suggestedPrompts: [`Available sizes for ${p.name}`, `Specs for ${p.name}`],
      };
    }

    if (/\b(stock|available|availability|in stock|left)\b/.test(text)) {
      return {
        text: `${p.name} is IN STOCK with ${p.stock} pairs ready to ship.\n• Sizes: ${sizesFormatted}\n• Colors: ${colorsFormatted}${
          prefNote ? `\n• ${prefNote}` : ''
        }`,
        productIds: [p.id],
        suggestedPrompts: [`Price of ${p.name}`, `Add ${p.name} to cart`],
      };
    }

    if (/\b(spec|specs|weight|drop|material|upper|detail|details|rating|review)\b/.test(text)) {
      return {
        text: `${p.name} Specifications:\n• Weight: ${p.specs.weight}\n• Heel-to-Toe Drop: ${p.specs.drop}\n• Upper: ${p.specs.upper}\n• Rating: ${p.rating}★ (${p.reviews} reviews)\n\n${p.description}`,
        productIds: [p.id],
      };
    }

    return {
      text: `${p.name} (${p.brand} · ${p.category}) — ${formatProductPriceSummary(
        p
      )}\n• Stock: ${p.stock} pairs available\n• Colors: ${colorsFormatted}\n• Sizes: ${sizesFormatted}${
        prefNote ? `\n• ${prefNote}` : ''
      }`,
      productIds: [p.id],
      actionLinks: [{ label: `View ${p.name}`, to: `/product/${p.id}` }],
      suggestedPrompts: [`Specs for ${p.name}`, `Add ${p.name} to cart`],
    };
  }

  // 9. Catalog Overview / Categories / Brands
  if (/\b(categories|category|what do you sell|all brands|brands|catalog)\b/.test(text)) {
    const catSummary = CATEGORIES.map((c) => `• ${c.name} (${c.count} models) — ${c.subtitle}`).join('\n');
    const prices = PRODUCTS.map(getEffectivePrice);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    return {
      text: `We carry ${PRODUCTS.length} curated footwear silhouettes priced from $${minP} to $${maxP} across ${BRANDS.length} brands (${BRANDS.join(
        ', '
      )}):\n\n${catSummary}`,
      actionLinks: [
        { label: 'Explore Categories', to: '/categories' },
        { label: 'Shop All Shoes', to: '/shop' },
      ],
      suggestedPrompts: ['Running shoes', 'What shoes are on sale?', 'Best sellers'],
    };
  }

  // 10. Multi-Facet Catalog Search & Recommendations
  const categoryFilter = detectCategory(text);
  const brandFilter = detectBrand(text);
  const colorFilter = detectColorKeyword(text);
  const { usSize: requestedSize } = parseRequestedSize(text);

  let maxPrice: number | null = null;
  let minPrice: number | null = null;
  const underMatch = text.match(/\b(?:under|below|less than|max|budget|up to)\s*\$?\s*(\d{2,4})\b/);
  if (underMatch) maxPrice = parseInt(underMatch[1], 10);

  const overMatch = text.match(/\b(?:over|above|more than|min|at least)\s*\$?\s*(\d{2,4})\b/);
  if (overMatch) minPrice = parseInt(overMatch[1], 10);

  const betweenMatch = text.match(/\bbetween\s*\$?\s*(\d{2,4})\s*(?:and|-|to)\s*\$?\s*(\d{2,4})\b/);
  if (betweenMatch) {
    minPrice = parseInt(betweenMatch[1], 10);
    maxPrice = parseInt(betweenMatch[2], 10);
  }

  const wantsSale = /\b(sale|discount|discounts|deal|deals|promo|markdown|clearance)\b/.test(text);
  const wantsNew = /\b(new|latest|recent|arrival|arrivals|drop|drops)\b/.test(text);
  const wantsBest = /\b(best|top|popular|favorite|favourite|recommend|recommended|rated)\b/.test(text);
  const wantsCheapest = /\b(cheap|cheapest|affordable|lowest|budget)\b/.test(text);
  const wantsExpensive = /\b(expensive|highest|luxury|flagship)\b/.test(text);

  const hasSearchCriteria = Boolean(
    categoryFilter ||
      brandFilter ||
      colorFilter ||
      requestedSize !== null ||
      maxPrice !== null ||
      minPrice !== null ||
      wantsSale ||
      wantsNew ||
      wantsBest ||
      wantsCheapest ||
      wantsExpensive ||
      /\b(shoes|sneakers|all|available|featured|show|browse|find|price|prices)\b/.test(text)
  );

  if (hasSearchCriteria) {
    let results = PRODUCTS.filter((p) => {
      if (categoryFilter && p.category !== categoryFilter) return false;
      if (brandFilter && p.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
      if (colorFilter && !productMatchesColor(p, colorFilter)) return false;
      if (requestedSize !== null && !p.availableSizes.includes(requestedSize)) return false;
      const effective = getEffectivePrice(p);
      if (maxPrice !== null && effective > maxPrice) return false;
      if (minPrice !== null && effective < minPrice) return false;
      if (wantsSale && p.discountPrice === null) return false;
      if (wantsNew && !p.isNewArrival) return false;
      return true;
    });

    let usedSavedPrefNote = '';
    if (
      !categoryFilter &&
      !brandFilter &&
      !colorFilter &&
      !wantsSale &&
      !wantsNew &&
      prefs.preferredCategory !== 'All' &&
      /\b(recommend|for me|my style|pick)\b/.test(text)
    ) {
      const prefMatches = results.filter((p) => p.category === prefs.preferredCategory);
      if (prefMatches.length > 0) {
        results = prefMatches;
        usedSavedPrefNote = ` (matched to your saved ${prefs.preferredCategory} preference)`;
      }
    }

    if (wantsCheapest) {
      results.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (wantsExpensive) {
      results.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (wantsBest) {
      results.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (wantsSale) {
      results.sort(
        (a, b) =>
          b.price - (b.discountPrice ?? b.price) - (a.price - (a.discountPrice ?? a.price))
      );
    }

    if (requestedSize === null && prefs.preferredSize !== null && results.length > 1) {
      const savedSz = prefs.preferredSize;
      results.sort((a, b) => {
        const aHas = a.availableSizes.includes(savedSz) ? 1 : 0;
        const bHas = b.availableSizes.includes(savedSz) ? 1 : 0;
        return bHas - aHas;
      });
    }

    if (results.length > 0) {
      const top3 = results.slice(0, 3);
      const criteriaBits: string[] = [];
      if (wantsSale) criteriaBits.push('on sale');
      if (wantsNew) criteriaBits.push('new arrivals');
      if (categoryFilter) criteriaBits.push(categoryFilter);
      if (brandFilter) criteriaBits.push(brandFilter);
      if (colorFilter) criteriaBits.push(`${colorFilter} colorway`);
      if (requestedSize !== null) {
        criteriaBits.push(`size ${formatShoeSize(requestedSize, sizeSystem)}`);
      }
      if (maxPrice !== null) criteriaBits.push(`under $${maxPrice}`);
      if (minPrice !== null) criteriaBits.push(`over $${minPrice}`);

      const criteriaLabel =
        criteriaBits.length > 0 ? ` (${criteriaBits.join(', ')})` : usedSavedPrefNote;

      const summaryList = top3.map(formatProductLine).join('\n');
      const shopParams = new URLSearchParams();
      if (categoryFilter) shopParams.set('category', categoryFilter);
      if (wantsSale) shopParams.set('sale', 'true');
      const shopUrl = shopParams.toString() ? `/shop?${shopParams.toString()}` : '/shop';

      return {
        text: `Found ${results.length} matching shoe${
          results.length === 1 ? '' : 's'
        }${criteriaLabel}:\n${summaryList}${
          results.length > 3 ? `\n\nShowing the top 3 below:` : ''
        }`,
        productIds: top3.map((p) => p.id),
        actionLinks: [{ label: `View All ${results.length} in Shop`, to: shopUrl }],
        suggestedPrompts: [
          wantsSale ? 'Best sellers' : 'What shoes are on sale?',
          'Running shoes under $170',
          'Check my cart',
        ],
      };
    }

    const fallbackPool = categoryFilter
      ? PRODUCTS.filter((p) => p.category === categoryFilter)
      : PRODUCTS;
    const minAvailable = Math.min(...fallbackPool.map(getEffectivePrice));
    const closest = [...fallbackPool]
      .sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
      .slice(0, 3);

    return {
      text: `No exact match found for that filter combination.${
        maxPrice !== null
          ? ` Our most affordable ${categoryFilter ?? ''} shoe starts at $${minAvailable}.`
          : ''
      } Here are the closest options in stock:`,
      productIds: closest.map((p) => p.id),
      actionLinks: [{ label: 'Browse Full Catalog', to: '/shop' }],
      suggestedPrompts: ['What shoes are on sale?', 'Browse all categories'],
    };
  }

  // 11. Greetings / Thanks
  if (/^(hi|hello|hey|yo|sup|good morning|good afternoon|good evening|hola|bonjour)\b/.test(text)) {
    const prefGreet =
      prefs.preferredSize !== null || prefs.preferredCategory !== 'All'
        ? ` Saved preferences (${
            prefs.preferredCategory !== 'All' ? prefs.preferredCategory : 'All Categories'
          }${
            prefs.preferredSize !== null
              ? `, ${formatShoeSize(prefs.preferredSize, sizeSystem)}`
              : ''
          }) are active.`
        : '';
    return {
      text: `Hi! ${
        personaName === 'LILIAC' ? "I'm LILIAC 💜" : `Welcome to ${STORE_CONFIG.storeName}!`
      } I know every shoe, price, size, colorway, policy, and page across the store — ask me anything for instant answers.${prefGreet}`,
      suggestedPrompts: [
        'What shoes are on sale?',
        'Best running shoes',
        'About SOLEX',
        'Check my cart',
      ],
    };
  }

  if (/\b(thanks|thank you|thx|awesome|great|nice|cool)\b/.test(text)) {
    return {
      text: "You're welcome! Let me know anytime if you want to compare models, check sizes, add pairs to your cart, or review store policies.",
      suggestedPrompts: ['Check my cart', 'Best sellers', 'Shipping details'],
    };
  }

  // 12. Fallback with featured products & full capabilities
  const featuredPicks = PRODUCTS.filter((p) => p.isFeatured).slice(0, 2);
  return {
    text: `I can answer anything inside ${STORE_CONFIG.storeName}: search all ${PRODUCTS.length} shoes by price/size/color, add shoes directly to your cart, check your wishlist or saved orders, or share our brand story and policies. Here are two featured picks:`,
    productIds: featuredPicks.map((p) => p.id),
    suggestedPrompts: [
      'Running shoes under $170',
      'What shoes are on sale?',
      'About SOLEX',
      'Check my cart',
    ],
  };
}

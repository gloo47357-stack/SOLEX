import {
  Check,
  ExternalLink,
  RotateCcw,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatShoeSize, SizeSystem, usePreferences } from '../context/PreferencesContext';
import { ALL_SIZES, CATEGORIES, getEffectivePrice, PRODUCTS } from '../data/products';
import { Product, ShoeCategory } from '../types/product';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import {
  DEFAULT_SUPPORT_PREFS,
  generateLocalBotReply,
  SupportActionLink,
  SupportBotPrefs,
} from '../utils/localSupportBot';
import { ColorwayShoeImage } from './ColorwayShoeImage';
import { LiliacAvatar } from './LiliacAvatar';
import { SOLEX_LOGO_SRC } from './SolexBrand';

interface ChatCartConfirmation {
  productId: string;
  productName: string;
  size: number;
  colorName: string;
  quantity: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedProductIds?: string[];
  cartConfirmation?: ChatCartConfirmation;
  suggestedFollowUps?: string[];
  actionLinks?: SupportActionLink[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'liliac-welcome',
  role: 'assistant',
  text: "Hi! I'm LILIAC 💜 Your instant SOLEX shoe shopping assistant. Ask me about any shoe, price, size, colorway, order, or our brand—no waiting, saved right in your browser!",
  suggestedFollowUps: [
    'Best running shoes under $180',
    'What shoes are on sale?',
    'About SOLEX',
    'Check my cart',
  ],
};

function ChatProductCard({
  product,
  preferredSize,
  onNavigate,
}: {
  product: Product;
  preferredSize: number | null;
  onNavigate: () => void;
}) {
  const { addToCart } = useCart();
  const { sizeSystem } = usePreferences();

  const initialSize =
    preferredSize !== null && product.availableSizes.includes(preferredSize)
      ? preferredSize
      : product.availableSizes.includes(9.5)
      ? 9.5
      : product.availableSizes[Math.floor(product.availableSizes.length / 2)] ?? 9;

  const [selectedSize, setSelectedSize] = useState<number>(initialSize);
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (preferredSize !== null && product.availableSizes.includes(preferredSize)) {
      setSelectedSize(preferredSize);
    }
  }, [preferredSize, product.availableSizes]);

  const effectivePrice = getEffectivePrice(product);
  const activeColor = product.availableColors[selectedColorIdx] ?? product.availableColors[0];

  const handleQuickAdd = () => {
    addToCart(product, selectedSize, activeColor, 1, false);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-purple-900/50 bg-white dark:bg-[#18181D] overflow-hidden shadow-xs">
      <div className="flex gap-3 p-2.5">
        <Link
          to={`/product/${product.id}`}
          onClick={onNavigate}
          className="w-20 h-20 rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0 border border-neutral-200 dark:border-neutral-800"
        >
          <ColorwayShoeImage
            src={product.images[0].src}
            alt={product.name}
            color={activeColor}
            className="w-full h-full object-cover"
          />
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 truncate">
                {product.brand} · {product.category}
              </p>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                {product.stock} in stock
              </span>
            </div>
            <Link
              to={`/product/${product.id}`}
              onClick={onNavigate}
              className="text-sm font-bold text-[#111111] dark:text-white hover:text-purple-600 dark:hover:text-purple-400 transition-colors truncate block"
            >
              {product.name}
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-extrabold text-[#111111] dark:text-white">
                ${effectivePrice}
              </span>
              {product.discountPrice !== null && (
                <span className="text-xs text-neutral-400 line-through">${product.price}</span>
              )}
            </div>

            <div className="flex items-center gap-1" role="group" aria-label={`Colors for ${product.name}`}>
              {product.availableColors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={idx === selectedColorIdx}
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                    idx === selectedColorIdx
                      ? 'border-purple-500 scale-110 ring-1 ring-purple-500'
                      : 'border-neutral-400/50 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-2.5 pb-2.5 pt-1.5 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
        <label htmlFor={`chat-size-${product.id}`} className="sr-only">
          Select size for {product.name}
        </label>
        <select
          id={`chat-size-${product.id}`}
          value={selectedSize}
          onChange={(e) => setSelectedSize(Number(e.target.value))}
          className="px-2 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-purple-500"
        >
          {product.availableSizes.map((sz) => (
            <option key={sz} value={sz}>
              {formatShoeSize(sz, sizeSystem)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            added
              ? 'bg-emerald-600 text-white'
              : 'bg-[#111111] text-white hover:bg-purple-600 dark:bg-purple-600 dark:hover:bg-purple-500'
          }`}
        >
          {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
          <span>{added ? 'Added' : 'Add to Cart'}</span>
        </button>

        <Link
          to={`/product/${product.id}`}
          onClick={onNavigate}
          aria-label={`View ${product.name} details`}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function LiliacAssistant() {
  const { items: cartItems, itemCount, subtotal, shipping, total, addToCart, openDrawer } =
    useCart();
  const { sizeSystem, setSizeSystem, setTheme } = usePreferences();

  const [isOpen, setIsOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState<SupportBotPrefs>(DEFAULT_SUPPORT_PREFS);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Hydrate conversation & saved user preferences from LocalStorage
  useEffect(() => {
    const savedChat = getStorageItem<ChatMessage[]>(STORAGE_KEYS.LILIAC_CHAT, []);
    if (Array.isArray(savedChat) && savedChat.length > 0) {
      setMessages(savedChat);
    }

    const savedPrefs = getStorageItem<SupportBotPrefs>(
      STORAGE_KEYS.SUPPORT_BOT_PREFS,
      DEFAULT_SUPPORT_PREFS
    );
    setPrefs({
      preferredSize:
        typeof savedPrefs?.preferredSize === 'number' &&
        ALL_SIZES.includes(savedPrefs.preferredSize)
          ? savedPrefs.preferredSize
          : null,
      preferredCategory:
        savedPrefs?.preferredCategory &&
        ['All', 'Running', 'Lifestyle', 'Basketball', 'Training'].includes(
          savedPrefs.preferredCategory
        )
          ? savedPrefs.preferredCategory
          : 'All',
      maxBudget: typeof savedPrefs?.maxBudget === 'number' ? savedPrefs.maxBudget : null,
    });

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setStorageItem(STORAGE_KEYS.LILIAC_CHAT, messages.slice(-40));
  }, [messages, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    setStorageItem(STORAGE_KEYS.SUPPORT_BOT_PREFS, prefs);
  }, [prefs, hydrated]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll and focus input on open
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const timer = window.setTimeout(() => {
      if (!showPrefs) inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen, messages, isTyping, showPrefs]);

  // Escape closes chat
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const cartSnapshot = useMemo(
    () => ({
      items: cartItems.map((i) => ({
        name: i.product.name,
        size: i.size,
        colorName: i.color.name,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
      })),
      itemCount,
      subtotal,
      shipping,
      total,
    }),
    [cartItems, itemCount, subtotal, shipping, total]
  );

  const sendMessage = useCallback(
    (textOverride?: string) => {
      const trimmed = (textOverride ?? input).trim();
      if (!trimmed || isTyping) return;

      if (showPrefs) setShowPrefs(false);

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      if (!textOverride) setInput('');
      setIsTyping(true);

      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }

      // Instant local knowledge-base reply (< 0.2s) with zero API keys or network calls
      replyTimerRef.current = window.setTimeout(() => {
        const result = generateLocalBotReply({
          query: trimmed,
          prefs,
          sizeSystem,
          cart: cartSnapshot,
          personaName: 'LILIAC',
        });

        if (result.updatedPrefs) {
          const { sizeSystem: nextUnit, theme: nextTheme, ...restPrefs } = result.updatedPrefs;
          if (nextUnit) setSizeSystem(nextUnit);
          if (nextTheme) setTheme(nextTheme);
          if (Object.keys(restPrefs).length > 0) {
            setPrefs((prev) => ({ ...prev, ...restPrefs }));
          }
        }

        let cartConfirmation: ChatCartConfirmation | undefined;
        if (result.cartAction?.type === 'add' && result.cartAction.productId) {
          const targetProduct = PRODUCTS.find((p) => p.id === result.cartAction?.productId);
          if (targetProduct) {
            const chosenSize =
              result.cartAction.size ??
              targetProduct.availableSizes[Math.floor(targetProduct.availableSizes.length / 2)] ??
              9;
            const chosenColor =
              targetProduct.availableColors.find(
                (c) => c.name.toLowerCase() === result.cartAction?.colorName?.toLowerCase()
              ) ?? targetProduct.availableColors[0];
            const chosenQty = result.cartAction.quantity ?? 1;

            addToCart(targetProduct, chosenSize, chosenColor, chosenQty, false);
            cartConfirmation = {
              productId: targetProduct.id,
              productName: targetProduct.name,
              size: chosenSize,
              colorName: chosenColor.name,
              quantity: chosenQty,
            };
          }
        }

        const assistantMsg: ChatMessage = {
          id: `liliac-${Date.now()}`,
          role: 'assistant',
          text: result.text,
          recommendedProductIds: result.productIds ?? [],
          cartConfirmation,
          suggestedFollowUps: result.suggestedPrompts ?? [],
          actionLinks: result.actionLinks,
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setIsTyping(false);
      }, 180);
    },
    [
      input,
      isTyping,
      showPrefs,
      prefs,
      sizeSystem,
      cartSnapshot,
      setSizeSystem,
      setTheme,
      addToCart,
    ]
  );

  const resetChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsTyping(false);
    setMessages([WELCOME_MESSAGE]);
    setStorageItem(STORAGE_KEYS.LILIAC_CHAT, [WELCOME_MESSAGE]);
    setInput('');
  };

  const handleActionLink = (link: SupportActionLink) => {
    if (link.action === 'open_cart') {
      setIsOpen(false);
      openDrawer();
      return;
    }
    if (link.action === 'open_prefs') {
      setShowPrefs(true);
      return;
    }
    if (link.to) {
      setIsOpen(false);
    }
  };

  return (
    <div
      className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 flex flex-col items-end ${
        isOpen ? 'z-50' : 'z-40'
      }`}
    >
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="LILIAC Shoe Shopping Assistant"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] h-[min(560px,calc(100vh-5.5rem))] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#111114] text-[#111111] dark:text-white border border-neutral-200 dark:border-purple-900/50 shadow-2xl transition-all duration-150 origin-bottom-right"
        >
          {/* Header */}
          <header className="px-4 py-3.5 bg-[#111111] text-white border-b border-purple-900/40 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <LiliacAvatar size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-extrabold tracking-wide text-white">
                    LILIAC
                  </h2>
                  <img
                    src={SOLEX_LOGO_SRC}
                    alt="SOLEX"
                    width={175}
                    height={95}
                    className="h-7 w-auto aspect-[175/95] rounded bg-black object-contain border border-neutral-800 shrink-0"
                  />
                </div>
                <p className="text-[11px] text-neutral-300 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" aria-hidden="true" />
                  <span>Online – Instant Answers</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowPrefs((prev) => !prev)}
                aria-expanded={showPrefs}
                title="Saved Size & Category Preferences"
                aria-label="Toggle saved preferences"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  showPrefs
                    ? 'bg-purple-600 text-white'
                    : 'text-neutral-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetChat}
                title="Clear chat history"
                aria-label="Clear chat history"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close LILIAC chat"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* LocalStorage Preferences Panel */}
          {showPrefs && (
            <div className="p-3.5 bg-neutral-50 dark:bg-[#16161B] border-b border-neutral-200 dark:border-purple-900/40 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                  Saved Preferences
                </p>
                <button
                  type="button"
                  onClick={() => setPrefs(DEFAULT_SUPPORT_PREFS)}
                  className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="liliac-pref-unit"
                    className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                  >
                    Size System
                  </label>
                  <div
                    id="liliac-pref-unit"
                    className="grid grid-cols-2 rounded-lg p-0.5 bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800"
                  >
                    {(['US', 'EU'] as SizeSystem[]).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setSizeSystem(unit)}
                        className={`py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          sizeSystem === unit
                            ? 'bg-white dark:bg-purple-600 text-[#111111] dark:text-white shadow-2xs'
                            : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="liliac-pref-size"
                    className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                  >
                    My Shoe Size
                  </label>
                  <select
                    id="liliac-pref-size"
                    value={prefs.preferredSize ?? ''}
                    onChange={(e) =>
                      setPrefs((prev) => ({
                        ...prev,
                        preferredSize: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#111111] dark:text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="">Any Size</option>
                    {ALL_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {formatShoeSize(sz, sizeSystem)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                  Favorite Category
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...CATEGORIES.map((c) => c.name)] as (ShoeCategory | 'All')[]).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPrefs((prev) => ({ ...prev, preferredCategory: cat }))}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                          prefs.preferredCategory === cat
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700 hover:border-purple-500'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F8FA] dark:bg-[#0D0D10]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const recommendedProducts = (msg.recommendedProductIds ?? [])
                .map((id) => PRODUCTS.find((p) => p.id === id))
                .filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`flex items-end gap-2 max-w-[90%] ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {!isUser && <LiliacAvatar size="sm" className="mb-0.5" />}

                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#111111] text-white dark:bg-purple-600 rounded-br-sm'
                          : 'bg-white dark:bg-[#18181D] text-[#111111] dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 rounded-bl-sm shadow-2xs'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>

                  {/* Cart Action Confirmation inside Chat */}
                  {msg.cartConfirmation && (
                    <div className="mt-2 ml-9 max-w-[85%] p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/70 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                          <span>Added to Cart</span>
                        </p>
                        <p className="text-[11px] text-purple-800/80 dark:text-purple-300 truncate mt-0.5">
                          {msg.cartConfirmation.productName} ·{' '}
                          {formatShoeSize(msg.cartConfirmation.size, sizeSystem)} · Qty{' '}
                          {msg.cartConfirmation.quantity}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="px-2.5 py-1.5 rounded-lg bg-[#111111] dark:bg-purple-600 text-white text-[11px] font-semibold hover:bg-purple-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        View Cart
                      </button>
                    </div>
                  )}

                  {/* Product Recommendations Grid */}
                  {recommendedProducts.length > 0 && (
                    <div className="mt-2.5 ml-9 w-[calc(100%-2.25rem)] space-y-2">
                      {recommendedProducts.map((product) => (
                        <ChatProductCard
                          key={product.id}
                          product={product}
                          preferredSize={prefs.preferredSize}
                          onNavigate={() => setIsOpen(false)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Action Links */}
                  {!isUser && msg.actionLinks && msg.actionLinks.length > 0 && (
                    <div className="mt-2 ml-9 flex flex-wrap gap-1.5">
                      {msg.actionLinks.map((link) =>
                        link.to ? (
                          <Link
                            key={link.label}
                            to={link.to}
                            onClick={() => handleActionLink(link)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] dark:bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => handleActionLink(link)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] dark:bg-purple-600 text-white hover:bg-purple-700 transition-colors cursor-pointer"
                          >
                            <span>{link.label}</span>
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {/* Suggested Follow-Ups */}
                  {!isUser &&
                    msg.suggestedFollowUps &&
                    msg.suggestedFollowUps.length > 0 &&
                    msg.id === messages[messages.length - 1]?.id &&
                    !isTyping && (
                      <div className="mt-2.5 ml-9 flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#18181D] border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-colors text-left cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-end gap-2">
                <LiliacAvatar size="sm" />
                <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white dark:bg-[#18181D] border border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white dark:bg-[#141418] border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="liliac-chat-input" className="sr-only">
              Ask LILIAC about shoes
            </label>
            <input
              ref={inputRef}
              id="liliac-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask shoes, prices, sizes, orders, story..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-[#111111] dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message to LILIAC"
              className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Minimize LILIAC shopping assistant' : 'Open LILIAC shopping assistant'}
        className="group flex items-center gap-2.5 px-3 sm:pl-2 sm:pr-4 py-2 rounded-full bg-[#111111] text-white border border-purple-500/50 shadow-xl hover:border-purple-400 hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
      >
        <LiliacAvatar size="md" />
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-xs sm:text-sm font-extrabold tracking-wide">
              LILIAC
            </span>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
          </div>
          <span className="hidden sm:block text-[10px] text-purple-200">
            {isOpen ? 'Close Chat' : 'Online – Ready to Help'}
          </span>
        </div>
      </button>
    </div>
  );
}

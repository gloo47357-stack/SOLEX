import {
  Check,
  ExternalLink,
  MessageCircle,
  Send,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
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
import { SolexBrand } from './SolexBrand';

interface SupportMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: string;
  productIds?: string[];
  suggestedPrompts?: string[];
  actionLinks?: SupportActionLink[];
}

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createWelcomeMessage(prefs: SupportBotPrefs, sizeSystem: SizeSystem): SupportMessage {
  const prefParts: string[] = [];
  if (prefs.preferredCategory !== 'All') prefParts.push(prefs.preferredCategory);
  if (prefs.preferredSize !== null) prefParts.push(formatShoeSize(prefs.preferredSize, sizeSystem));

  const prefNote =
    prefParts.length > 0 ? ` Saved preferences active: ${prefParts.join(' · ')}.` : '';

  return {
    id: 'support-welcome',
    role: 'bot',
    text: `Hi! Welcome to SOLEX Instant Support. Ask about shoe prices, sizes, colors, live stock, shipping, or your cart & orders.${prefNote}`,
    timestamp: getCurrentTimeLabel(),
    suggestedPrompts: [
      'What shoes are on sale?',
      'Running shoes under $170',
      'Check my cart',
      'Track my order',
    ],
  };
}

function SupportProductCard({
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
      : product.availableSizes[Math.floor(product.availableSizes.length / 2)] ??
        product.availableSizes[0];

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
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden shadow-2xs">
      <div className="flex gap-2.5 p-2.5">
        <Link
          to={`/product/${product.id}`}
          onClick={onNavigate}
          className="w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0 border border-neutral-200 dark:border-neutral-800"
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
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FF6B35] truncate">
                {product.brand} · {product.category}
              </p>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                {product.stock} left
              </span>
            </div>
            <Link
              to={`/product/${product.id}`}
              onClick={onNavigate}
              className="text-xs font-bold text-[#111111] dark:text-white hover:text-[#FF6B35] transition-colors truncate block mt-0.5"
            >
              {product.name}
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-sm font-extrabold text-[#111111] dark:text-white">
                ${effectivePrice}
              </span>
              {product.discountPrice !== null && (
                <span className="text-[11px] text-neutral-400 line-through">${product.price}</span>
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
                  className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                    idx === selectedColorIdx
                      ? 'border-[#FF6B35] scale-110 ring-1 ring-[#FF6B35]'
                      : 'border-neutral-400/50 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-2.5 pb-2.5 pt-1.5 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center gap-1.5">
        <label htmlFor={`support-size-${product.id}`} className="sr-only">
          Select size for {product.name}
        </label>
        <select
          id={`support-size-${product.id}`}
          value={selectedSize}
          onChange={(e) => setSelectedSize(Number(e.target.value))}
          className="px-2 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-[#FF6B35]"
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
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            added
              ? 'bg-emerald-600 text-white'
              : 'bg-[#111111] text-white hover:bg-[#FF6B35] dark:bg-white dark:text-[#111111] dark:hover:bg-[#FF6B35] dark:hover:text-white'
          }`}
        >
          {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
          <span>{added ? 'Added' : 'Add to Cart'}</span>
        </button>

        <Link
          to={`/product/${product.id}`}
          onClick={onNavigate}
          aria-label={`View ${product.name}`}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function SupportChatbot() {
  const { items: cartItems, itemCount, subtotal, shipping, total, addToCart, openDrawer } =
    useCart();
  const { sizeSystem, setSizeSystem, setTheme } = usePreferences();

  const [isOpen, setIsOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState<SupportBotPrefs>(DEFAULT_SUPPORT_PREFS);
  const [messages, setMessages] = useState<SupportMessage[]>(() => [
    createWelcomeMessage(DEFAULT_SUPPORT_PREFS, 'US'),
  ]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  // Load saved preferences & chat history from LocalStorage once on mount
  useEffect(() => {
    const savedPrefs = getStorageItem<SupportBotPrefs>(
      STORAGE_KEYS.SUPPORT_BOT_PREFS,
      DEFAULT_SUPPORT_PREFS
    );
    const cleanPrefs: SupportBotPrefs = {
      preferredSize:
        typeof savedPrefs?.preferredSize === 'number' && ALL_SIZES.includes(savedPrefs.preferredSize)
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
    };
    setPrefs(cleanPrefs);

    const savedChat = getStorageItem<SupportMessage[]>(STORAGE_KEYS.SUPPORT_BOT_CHAT, []);
    if (Array.isArray(savedChat) && savedChat.length > 0) {
      setMessages(savedChat);
    } else {
      setMessages([createWelcomeMessage(cleanPrefs, sizeSystem)]);
    }

    setHydrated(true);
  }, []);

  // Persist chat history in LocalStorage
  useEffect(() => {
    if (!hydrated) return;
    setStorageItem(STORAGE_KEYS.SUPPORT_BOT_CHAT, messages.slice(-40));
  }, [messages, hydrated]);

  // Persist bot preferences in LocalStorage
  useEffect(() => {
    if (!hydrated) return;
    setStorageItem(STORAGE_KEYS.SUPPORT_BOT_PREFS, prefs);
  }, [prefs, hydrated]);

  // Clean up pending typing timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll and focus input when opened
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const focusTimer = window.setTimeout(() => {
      if (!showPrefs) inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen, messages, isTyping, showPrefs]);

  // Escape key closes popup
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
    (overrideText?: string) => {
      const trimmed = (overrideText ?? input).trim();
      if (!trimmed || isTyping) return;

      if (showPrefs) setShowPrefs(false);

      const userMsg: SupportMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: getCurrentTimeLabel(),
      };

      setMessages((prev) => [...prev, userMsg]);
      if (!overrideText) setInput('');
      setIsTyping(true);

      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }

      typingTimerRef.current = window.setTimeout(() => {
        const reply = generateLocalBotReply({
          query: trimmed,
          prefs,
          sizeSystem,
          cart: cartSnapshot,
        });

        if (reply.updatedPrefs) {
          const { sizeSystem: nextUnit, theme: nextTheme, ...restPrefs } = reply.updatedPrefs;
          if (nextUnit) {
            setSizeSystem(nextUnit);
          }
          if (nextTheme) {
            setTheme(nextTheme);
          }
          if (Object.keys(restPrefs).length > 0) {
            setPrefs((prev) => ({ ...prev, ...restPrefs }));
          }
        }

        if (reply.cartAction?.type === 'add' && reply.cartAction.productId) {
          const targetProduct = PRODUCTS.find((p) => p.id === reply.cartAction?.productId);
          if (targetProduct) {
            const chosenSize =
              reply.cartAction.size ??
              targetProduct.availableSizes[Math.floor(targetProduct.availableSizes.length / 2)] ??
              9;
            const chosenColor =
              targetProduct.availableColors.find(
                (c) => c.name.toLowerCase() === reply.cartAction?.colorName?.toLowerCase()
              ) ?? targetProduct.availableColors[0];
            addToCart(targetProduct, chosenSize, chosenColor, reply.cartAction.quantity ?? 1, false);
          }
        }

        const botMsg: SupportMessage = {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: reply.text,
          timestamp: getCurrentTimeLabel(),
          productIds: reply.productIds,
          suggestedPrompts: reply.suggestedPrompts,
          actionLinks: reply.actionLinks,
        };

        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      }, 220);
    },
    [input, isTyping, showPrefs, prefs, sizeSystem, cartSnapshot, setSizeSystem, setTheme, addToCart]
  );

  const handleClearChat = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    const freshWelcome = createWelcomeMessage(prefs, sizeSystem);
    setMessages([freshWelcome]);
    setStorageItem(STORAGE_KEYS.SUPPORT_BOT_CHAT, [freshWelcome]);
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
      className={`fixed bottom-4 left-4 sm:bottom-5 sm:left-5 flex flex-col items-start ${
        isOpen ? 'z-50' : 'z-40'
      }`}
    >
      {/* Popup Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="SOLEX Store Assistant"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[min(560px,calc(100vh-5.5rem))] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#0D0D11] text-[#111111] dark:text-white border border-neutral-200 dark:border-neutral-800 shadow-2xl origin-bottom-left"
        >
          {/* Header */}
          <header className="px-4 py-3 bg-[#111111] dark:bg-[#070709] text-white border-b border-neutral-800 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF6B35] text-white flex items-center justify-center shrink-0 shadow-xs">
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <SolexBrand
                    size="xs"
                    suffix="Concierge"
                    textClassName="font-display text-sm font-extrabold tracking-wide text-white truncate"
                  />
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Instant
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                  Catalog, Sizing & Order Help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowPrefs((prev) => !prev)}
                aria-expanded={showPrefs}
                aria-label="Toggle saved preferences"
                title="Saved Size & Category Preferences"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  showPrefs
                    ? 'bg-[#FF6B35] text-white'
                    : 'text-neutral-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                aria-label="Clear chat history"
                title="Clear chat"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close support chat"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* User Preferences Panel (LocalStorage) */}
          {showPrefs && (
            <div className="p-3.5 bg-neutral-50 dark:bg-[#141418] border-b border-neutral-200 dark:border-neutral-800 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-200">
                  Saved Preferences
                </p>
                <button
                  type="button"
                  onClick={() => setPrefs(DEFAULT_SUPPORT_PREFS)}
                  className="text-[11px] font-medium text-[#FF6B35] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="support-pref-unit"
                    className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                  >
                    Size System
                  </label>
                  <div
                    id="support-pref-unit"
                    className="grid grid-cols-2 rounded-lg p-0.5 bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800"
                  >
                    {(['US', 'EU'] as SizeSystem[]).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setSizeSystem(unit)}
                        className={`py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          sizeSystem === unit
                            ? 'bg-white dark:bg-[#FF6B35] text-[#111111] dark:text-white shadow-2xs'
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
                    htmlFor="support-pref-size"
                    className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mb-1"
                  >
                    My Shoe Size
                  </label>
                  <select
                    id="support-pref-size"
                    value={prefs.preferredSize ?? ''}
                    onChange={(e) =>
                      setPrefs((prev) => ({
                        ...prev,
                        preferredSize: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#111111] dark:text-white focus:outline-none focus:border-[#FF6B35]"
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
                            ? 'bg-[#FF6B35] text-white border-[#FF6B35]'
                            : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700 hover:border-[#FF6B35]'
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
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#F5F5F7] dark:bg-[#09090C]">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLatest = idx === messages.length - 1;
              const matchedProducts = (msg.productIds ?? [])
                .map((id) => PRODUCTS.find((p) => p.id === id))
                .filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#111111] text-white dark:bg-[#FF6B35] rounded-br-sm'
                        : 'bg-white dark:bg-[#141418] text-[#111111] dark:text-neutral-100 border border-neutral-200 dark:border-neutral-800 rounded-bl-sm shadow-2xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1 ${
                        isUser
                          ? 'text-white/70 text-right'
                          : 'text-neutral-400 dark:text-neutral-500'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Inline Product Cards */}
                  {matchedProducts.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {matchedProducts.map((product) => (
                        <SupportProductCard
                          key={product.id}
                          product={product}
                          preferredSize={prefs.preferredSize}
                          onNavigate={() => setIsOpen(false)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Real Navigation / Cart / Preference Action Links */}
                  {!isUser && msg.actionLinks && msg.actionLinks.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actionLinks.map((link) =>
                        link.to ? (
                          <Link
                            key={link.label}
                            to={link.to}
                            onClick={() => handleActionLink(link)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white transition-colors"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <button
                            key={link.label}
                            type="button"
                            onClick={() => handleActionLink(link)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <span>{link.label}</span>
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {/* Suggested Prompts */}
                  {!isUser &&
                    isLatest &&
                    !isTyping &&
                    msg.suggestedPrompts &&
                    msg.suggestedPrompts.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.suggestedPrompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors text-left cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start" aria-live="polite" aria-label="Assistant is typing">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white dark:bg-[#0D0D11] border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 shrink-0"
          >
            <label htmlFor="support-bot-input" className="sr-only">
              Ask about shoes, prices, sizes, colors, or orders
            </label>
            <input
              ref={inputRef}
              id="support-bot-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask sizes, prices, colors, orders..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm text-[#111111] dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/40 focus:border-[#FF6B35]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-[#FF6B35] hover:bg-[#e85c29] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Instant Bottom-Left Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close SOLEX Store Support' : 'Open SOLEX Store Support'}
        className="group flex items-center gap-2.5 px-3 sm:pl-2.5 sm:pr-4 py-2.5 rounded-full bg-[#111111] dark:bg-[#121216] text-white border border-neutral-700 hover:border-[#FF6B35] shadow-xl hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
      >
        <span className="relative w-8 h-8 rounded-full bg-[#FF6B35] flex items-center justify-center shrink-0">
          {isOpen ? (
            <X className="w-4 h-4 text-white" aria-hidden="true" />
          ) : (
            <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
          )}
          <span
            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#111111]"
            aria-hidden="true"
          />
        </span>
        <div className="text-left leading-tight">
          <span className="font-display text-xs sm:text-sm font-extrabold tracking-wide block">
            SOLEX Help
          </span>
          <span className="hidden sm:block text-[10px] text-neutral-300">
            {isOpen ? 'Close Assistant' : 'Instant Answers'}
          </span>
        </div>
      </button>
    </div>
  );
}

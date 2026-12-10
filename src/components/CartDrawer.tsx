import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { resolveProductColorImageSrc } from '../data/products';
import { ColorwayShoeImage } from './ColorwayShoeImage';
import { QuantitySelector } from './QuantitySelector';
import { WhatsAppIcon } from './WhatsAppIcon';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    shipping,
    total,
    freeShippingThreshold,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { sizeSystem } = usePreferences();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart drawer">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity"
        onClick={closeDrawer}
      />

      <div className="relative z-10 w-full max-w-md bg-white dark:bg-[#141416] text-[#111111] dark:text-white h-full flex flex-col shadow-2xl border-l border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FF6B35]" />
            <h2 className="text-lg font-bold">
              Your Cart <span className="text-neutral-500 font-medium tabular-nums">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-neutral-500 hover:text-[#111111] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        <div className="px-6 py-3 bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2">
            {remainingForFree === 0
              ? 'You unlocked free express shipping.'
              : `Add $${remainingForFree} more for free express shipping.`}
          </p>
          <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FF6B35] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mb-3" />
              <p className="text-base font-semibold mb-1">Your cart is empty</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 max-w-xs">
                Explore running, court, and lifestyle footwear to find your next pair.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white text-sm font-semibold transition-colors"
              >
                Browse Footwear
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800 last:border-b-0"
              >
                <Link
                  to={`/product/${item.product.id}`}
                  onClick={closeDrawer}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0 border border-neutral-200 dark:border-neutral-800"
                >
                  <ColorwayShoeImage
                    src={resolveProductColorImageSrc(item.product, item.color)}
                    alt={item.product.name}
                    color={item.color}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.product.id}`}
                      onClick={closeDrawer}
                      className="text-sm font-semibold truncate hover:text-[#FF6B35] transition-colors"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.product.name}`}
                      className="p-1 text-neutral-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                    {formatShoeSize(item.size, sizeSystem)} <span aria-hidden="true">·</span> {item.color.name}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <QuantitySelector
                      size="sm"
                      quantity={item.quantity}
                      max={item.product.stock}
                      onChange={(qty) => updateQuantity(item.key, qty)}
                    />
                    <span className="text-sm font-bold tabular-nums">
                      ${item.lineTotal}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#111111] dark:text-white">${subtotal}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-[#111111] dark:text-white">
                  {shipping === 0 ? 'Free' : `$${shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <span>Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#25D366] hover:bg-[#1EC75D] text-[#072613] text-sm font-bold transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="flex items-center justify-center px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                >
                  View Cart
                </Link>
                <Link
                  to="/checkout"
                  onClick={closeDrawer}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

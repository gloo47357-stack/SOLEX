import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { ColorwayShoeImage } from '../components/ColorwayShoeImage';
import { QuantitySelector } from '../components/QuantitySelector';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCart } from '../context/CartContext';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { resolveProductColorImageSrc } from '../data/products';

export function CartPage() {
  const {
    items,
    subtotal,
    shipping,
    total,
    freeShippingThreshold,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { sizeSystem } = usePreferences();

  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-4 pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white">
            Shopping Cart
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Review your selected footwear, sizes, and quantities before checkout.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-neutral-500 hover:text-red-500 transition-colors self-start sm:self-auto"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center max-w-md mx-auto">
          <ShoppingBag className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
            Add performance running, court, or lifestyle shoes to see them persisted here across sessions.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white text-sm font-semibold transition-colors"
          >
            <span>Explore Footwear</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800"
              >
                <Link
                  to={`/product/${item.product.id}`}
                  className="w-full sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0"
                >
                  <ColorwayShoeImage
                    src={resolveProductColorImageSrc(item.product, item.color)}
                    alt={item.product.name}
                    color={item.color}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {item.product.brand} · {item.product.category}
                  </p>
                  <Link
                    to={`/product/${item.product.id}`}
                    className="text-base font-bold text-[#111111] dark:text-white hover:text-[#FF6B35] transition-colors block truncate mt-0.5"
                  >
                    {item.product.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-300 mt-1.5">
                    <span>Size: {formatShoeSize(item.size, sizeSystem)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-neutral-300"
                        style={{ backgroundColor: item.color.hex }}
                      />
                      {item.color.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100 dark:border-neutral-800">
                  <QuantitySelector
                    size="sm"
                    quantity={item.quantity}
                    max={item.product.stock}
                    onChange={(qty) => updateQuantity(item.key, qty)}
                  />
                  <div className="text-right min-w-[64px]">
                    <p className="text-base font-bold tabular-nums">${item.lineTotal}</p>
                    {item.quantity > 1 && (
                      <p className="text-[11px] text-neutral-400 tabular-nums">
                        ${item.unitPrice} each
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.product.name} from cart`}
                    className="p-2 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-5">
              <h2 className="text-lg font-bold">Order Summary</h2>

              <p className="text-xs text-neutral-600 dark:text-neutral-400 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                {remainingForFree === 0
                  ? 'Your order qualifies for free express shipping.'
                  : `Add $${remainingForFree} more to unlock free express shipping.`}
              </p>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Subtotal</span>
                  <span className="font-semibold tabular-nums text-[#111111] dark:text-white">
                    ${subtotal}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                  <span>Shipping</span>
                  <span className="font-semibold tabular-nums text-[#111111] dark:text-white">
                    {shipping === 0 ? 'Free' : `$${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold pt-3 border-t border-neutral-200 dark:border-neutral-800">
                  <span>Total</span>
                  <span className="tabular-nums">${total}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link
                  to="/checkout"
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-[#25D366] hover:bg-[#1EC75D] text-[#072613] text-sm font-bold transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </Link>
                <Link
                  to="/checkout"
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white text-sm font-semibold transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

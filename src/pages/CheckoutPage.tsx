import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { CheckoutForm, WhatsAppPreparedOrder } from '../components/CheckoutForm';
import { QuantitySelector } from '../components/QuantitySelector';
import { ShoeImage } from '../components/ShoeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useCart } from '../context/CartContext';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { WhatsAppOrderItem } from '../types/product';

interface QuickOrderLocationState {
  quickOrderItem?: WhatsAppOrderItem;
}

export function CheckoutPage() {
  const location = useLocation();
  const state = (location.state as QuickOrderLocationState | null) ?? null;

  const { items: cartItems, clearCart } = useCart();
  const { sizeSystem } = usePreferences();
  const { showToast } = useToast();

  const [quickItem, setQuickItem] = useState<WhatsAppOrderItem | null>(
    state?.quickOrderItem ?? null
  );
  const [orderSource, setOrderSource] = useState<'quick' | 'cart'>(
    state?.quickOrderItem ? 'quick' : 'cart'
  );
  const [preparedOrder, setPreparedOrder] = useState<WhatsAppPreparedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const hydratedCartAsOrderItems = useMemo<WhatsAppOrderItem[]>(
    () =>
      cartItems.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        brand: i.product.brand,
        image: i.product.images[0].src,
        size: i.size,
        colorName: i.color.name,
        colorHex: i.color.hex,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    [cartItems]
  );

  const activeItems = useMemo<WhatsAppOrderItem[]>(() => {
    if (orderSource === 'quick' && quickItem) {
      return [quickItem];
    }
    return hydratedCartAsOrderItems;
  }, [orderSource, quickItem, hydratedCartAsOrderItems]);

  const handleWhatsAppOpened = (prepared: WhatsAppPreparedOrder) => {
    setPreparedOrder(prepared);
    showToast('WhatsApp opened with your order message. Press Send in WhatsApp.', 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyMessage = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.message);
      setCopied(true);
      showToast('Order message copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Unable to copy automatically; select the text manually.', 'error');
    }
  };

  const handleClearCartAfterConfirmation = () => {
    clearCart();
    setPreparedOrder(null);
    setQuickItem(null);
    showToast('Shopping cart cleared.');
  };

  if (preparedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-7">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#25D366]/15 text-[#16A34A] dark:text-[#25D366] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A] dark:text-[#25D366]">
                Awaiting WhatsApp Send & Store Confirmation
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111111] dark:text-white mt-1">
                Complete Your Order in WhatsApp
              </h1>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1.5 leading-relaxed">
                We prepared your formatted shoe order for WhatsApp. Please review and press <span className="font-semibold">Send</span> in the WhatsApp chat window. Your order is only confirmed once our store team replies on WhatsApp to verify stock and delivery details.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={preparedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1EC75D] text-[#072613] text-sm font-bold transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Open WhatsApp Chat</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy Message'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPreparedOrder(null)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Edit Details</span>
            </button>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Formatted WhatsApp Message
            </h2>
            <pre className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap leading-relaxed">
              {preparedOrder.message}
            </pre>
          </div>

          {/* Explicit Post-Confirmation Clear Cart Section */}
          <div className="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#111111] dark:text-white">
                Already confirmed with our store on WhatsApp?
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Your shopping cart stays preserved until you clear it manually after store confirmation.
              </p>
            </div>
            {orderSource === 'cart' && cartItems.length > 0 ? (
              <button
                type="button"
                onClick={handleClearCartAfterConfirmation}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-red-600 dark:hover:bg-red-600 dark:hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Cart</span>
              </button>
            ) : (
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: 'Cart', to: '/cart' },
          { label: 'WhatsApp Checkout' },
        ]}
      />

      <div className="mt-4 pb-8 border-b border-neutral-200 dark:border-neutral-800 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white">
            WhatsApp Order Checkout
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Enter your delivery details to generate a complete order message and open WhatsApp.
          </p>
        </div>

        {/* If user arrived via quick single-shoe order AND also has items in cart, allow toggling */}
        {quickItem && cartItems.length > 0 && (
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 self-start">
            <button
              type="button"
              onClick={() => setOrderSource('quick')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                orderSource === 'quick'
                  ? 'bg-white dark:bg-[#1E1E22] text-[#111111] dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              Selected Shoe Only (1)
            </button>
            <button
              type="button"
              onClick={() => setOrderSource('cart')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                orderSource === 'cart'
                  ? 'bg-white dark:bg-[#1E1E22] text-[#111111] dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              Full Cart ({cartItems.reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>
        )}
      </div>

      {/* Quick Item Quantity Adjustment Bar when ordering single shoe directly */}
      {orderSource === 'quick' && quickItem && (
        <div className="mt-6 p-4 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0">
              <ShoeImage
                src={quickItem.image}
                alt={quickItem.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Direct Shoe Order</p>
              <p className="text-sm font-bold text-[#111111] dark:text-white truncate">
                {quickItem.name} · {formatShoeSize(quickItem.size, sizeSystem)} ·{' '}
                {quickItem.colorName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-neutral-500">Qty:</span>
            <QuantitySelector
              size="sm"
              quantity={quickItem.quantity}
              max={15}
              onChange={(qty) => setQuickItem((prev) => (prev ? { ...prev, quantity: qty } : null))}
            />
          </div>
        </div>
      )}

      {activeItems.length === 0 ? (
        <div className="py-20 text-center max-w-md mx-auto">
          <ShoppingBag className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
            Add at least one pair of shoes before placing an order on WhatsApp.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF6B35] text-white text-sm font-semibold"
          >
            <span>Shop Footwear</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="pt-8">
          <CheckoutForm items={activeItems} onWhatsAppOpened={handleWhatsAppOpened} />
        </div>
      )}
    </div>
  );
}

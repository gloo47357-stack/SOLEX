import { Banknote, Building2, CreditCard, Eye, EyeOff, Info } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getEffectiveStoreWhatsAppNumber,
  STORE_CONFIG,
} from '../config/store';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { useToast } from '../context/ToastContext';
import { CheckoutDraft, WhatsAppOrderItem } from '../types/product';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import {
  buildWhatsAppUrl,
  calculateWhatsAppOrderTotals,
  formatCurrency,
  generateWhatsAppOrderMessage,
  openWhatsAppChat,
  sanitizePhoneDigits,
  validateWhatsAppOrder,
} from '../utils/whatsapp';
import { ColorwayShoeImage } from './ColorwayShoeImage';
import { WhatsAppOrderButton } from './WhatsAppOrderButton';

const DEFAULT_DRAFT: CheckoutDraft = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  orderNotes: '',
  paymentMethod: 'cod',
};

export interface WhatsAppPreparedOrder {
  whatsappUrl: string;
  message: string;
  customer: CheckoutDraft;
  items: WhatsAppOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

interface CheckoutFormProps {
  items: WhatsAppOrderItem[];
  onWhatsAppOpened: (prepared: WhatsAppPreparedOrder) => void;
}

export function CheckoutForm({ items, onWhatsAppOpened }: CheckoutFormProps) {
  const { sizeSystem } = usePreferences();
  const { showToast } = useToast();

  const [form, setForm] = useState<CheckoutDraft>(DEFAULT_DRAFT);
  const [storeNumberInput, setStoreNumberInput] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasEnvStoreNumber = Boolean(STORE_CONFIG.whatsappNumber);

  useEffect(() => {
    const saved = getStorageItem<CheckoutDraft>(STORAGE_KEYS.CHECKOUT_DRAFT, DEFAULT_DRAFT);
    setForm({
      fullName: saved.fullName || '',
      email: saved.email || '',
      phone: saved.phone || '',
      address: saved.address || '',
      city: saved.city || '',
      postalCode: saved.postalCode || '',
      orderNotes: saved.orderNotes || '',
      paymentMethod:
        saved.paymentMethod === 'bank_transfer' || saved.paymentMethod === 'card_on_delivery'
          ? saved.paymentMethod
          : 'cod',
    });

    if (!hasEnvStoreNumber) {
      setStoreNumberInput(getEffectiveStoreWhatsAppNumber());
    }
    setHydrated(true);
  }, [hasEnvStoreNumber]);

  useEffect(() => {
    if (!hydrated) return;
    setStorageItem(STORAGE_KEYS.CHECKOUT_DRAFT, form);
  }, [form, hydrated]);

  useEffect(() => {
    if (!hydrated || hasEnvStoreNumber) return;
    setStorageItem(STORAGE_KEYS.STORE_WHATSAPP_NUMBER, sanitizePhoneDigits(storeNumberInput));
  }, [storeNumberInput, hydrated, hasEnvStoreNumber]);

  const activeStoreNumber = hasEnvStoreNumber
    ? STORE_CONFIG.whatsappNumber
    : sanitizePhoneDigits(storeNumberInput);

  const totals = useMemo(() => calculateWhatsAppOrderTotals(items), [items]);

  const previewMessage = useMemo(
    () =>
      generateWhatsAppOrderMessage({
        items,
        customer: {
          ...form,
          fullName: form.fullName || 'Customer Name',
          phone: form.phone || 'WhatsApp Number',
          city: form.city || 'City',
          address: form.address || 'Delivery Address',
        },
        sizeSystem,
      }),
    [items, form, sizeSystem]
  );

  const updateField = <K extends keyof CheckoutDraft>(field: K, value: CheckoutDraft[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateWhatsAppOrder({
      items,
      customer: form,
      storeWhatsAppNumber: activeStoreNumber,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors)[0];
      showToast(firstError || 'Please complete all required order fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    const message = generateWhatsAppOrderMessage({
      items,
      customer: form,
      sizeSystem,
    });
    const whatsappUrl = buildWhatsAppUrl(activeStoreNumber, message);

    openWhatsAppChat(whatsappUrl);

    onWhatsAppOpened({
      whatsappUrl,
      message,
      customer: form,
      items,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
    });

    window.setTimeout(() => setIsSubmitting(false), 900);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-[#111111] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#25D366]/40 focus:border-[#25D366]';

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8" noValidate>
      <div className="lg:col-span-7 space-y-6">
        {/* Honest WhatsApp Confirmation Notice */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm">
          <Info className="w-5 h-5 text-[#16A34A] dark:text-[#25D366] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[#111111] dark:text-white">
              Order via Official WhatsApp Chat
            </p>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 leading-relaxed">
              Clicking <span className="font-semibold">Confirm Order on WhatsApp</span> opens WhatsApp with your itemized order pre-filled. Review and send the message manually—our store confirms stock and delivery directly in WhatsApp. Your shopping bag stays saved until you clear it.
            </p>
          </div>
        </div>

        {/* Store Owner WhatsApp Number Configuration (shown only if env var not set) */}
        {!hasEnvStoreNumber && (
          <section className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2.5">
            <label
              htmlFor="storeWhatsAppNumber"
              className="block text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200"
            >
              Store Recipient WhatsApp Number (Owner Config)
            </label>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              <code>VITE_STORE_WHATSAPP_NUMBER</code> is not set in environment variables yet. Enter the store&apos;s WhatsApp number with country code (digits only, no <code>+</code>, e.g. <code>15035550194</code>) to enable direct redirect.
            </p>
            <input
              id="storeWhatsAppNumber"
              type="tel"
              value={storeNumberInput}
              onChange={(e) => {
                setStoreNumberInput(e.target.value);
                if (errors.storeNumber) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.storeNumber;
                    return next;
                  });
                }
              }}
              placeholder="Country code + number without + (e.g. 15035550194)"
              className={inputClass}
            />
            {errors.storeNumber && (
              <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                {errors.storeNumber}
              </p>
            )}
          </section>
        )}

        {/* Customer Details */}
        <section className="p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-5">
          <h2 className="text-lg font-bold text-[#111111] dark:text-white">
            Customer & Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="block text-xs font-semibold mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="John Smith"
                className={inputClass}
                required
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold mb-1.5">
                WhatsApp Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+1 503 555 0148"
                className={inputClass}
                required
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="city" className="block text-xs font-semibold mb-1.5">
                City <span className="text-red-500">*</span>
              </label>
              <input
                id="city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Portland"
                className={inputClass}
                required
              />
              {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-xs font-semibold mb-1.5">
                Complete Delivery Address <span className="text-red-500">*</span>
              </label>
              <input
                id="address"
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="742 Evergreen Terrace, Apt 4B"
                className={inputClass}
                required
              />
              {errors.address && (
                <p className="text-xs text-red-500 mt-1">{errors.address}</p>
              )}
            </div>

            <div>
              <label htmlFor="postalCode" className="block text-xs font-semibold mb-1.5">
                Postal Code (Optional)
              </label>
              <input
                id="postalCode"
                type="text"
                value={form.postalCode}
                onChange={(e) => updateField('postalCode', e.target.value)}
                placeholder="97205"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold mb-1.5">
                Email (Optional)
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="john@example.com"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="orderNotes" className="block text-xs font-semibold mb-1.5">
                Order Notes (Optional)
              </label>
              <textarea
                id="orderNotes"
                rows={2}
                value={form.orderNotes}
                onChange={(e) => updateField('orderNotes', e.target.value)}
                placeholder="e.g., Please deliver in the evening or call before arrival."
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Payment Method Selection */}
        <section className="p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-4">
          <h2 className="text-lg font-bold text-[#111111] dark:text-white">
            Preferred Payment Method
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'cod' as const,
                title: 'Cash on Delivery',
                desc: 'Pay courier on arrival',
                icon: Banknote,
              },
              {
                id: 'bank_transfer' as const,
                title: 'Bank Transfer',
                desc: 'Receive IBAN in WhatsApp',
                icon: Building2,
              },
              {
                id: 'card_on_delivery' as const,
                title: 'Card on Delivery',
                desc: 'Mobile POS at door',
                icon: CreditCard,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const selected = form.paymentMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateField('paymentMethod', opt.id)}
                  aria-pressed={selected}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#25D366] bg-[#25D366]/10'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-2 ${
                      selected ? 'text-[#16A34A] dark:text-[#25D366]' : 'text-neutral-500'
                    }`}
                  />
                  <span className="text-sm font-semibold text-[#111111] dark:text-white">
                    {opt.title}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Order Summary & Live WhatsApp Preview */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 p-6 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 space-y-5">
          <h2 className="text-lg font-bold text-[#111111] dark:text-white">
            Order Summary
          </h2>

          {errors.items && (
            <p className="text-xs text-red-500 font-medium">{errors.items}</p>
          )}

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div
                key={`${item.productId}-${item.size}-${item.colorName}-${idx}`}
                className="flex items-center gap-3"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 shrink-0 border border-neutral-200 dark:border-neutral-800">
                  <ColorwayShoeImage
                    src={item.image}
                    alt={item.name}
                    color={{ name: item.colorName, hex: item.colorHex }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate text-[#111111] dark:text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {formatShoeSize(item.size, sizeSystem)} · {item.colorName} · Qty{' '}
                    {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#111111] dark:text-white">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
              <span>Shipping</span>
              <span className="tabular-nums font-medium text-[#111111] dark:text-white">
                {totals.shipping === 0 ? 'Free' : formatCurrency(totals.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold pt-3 border-t border-neutral-200 dark:border-neutral-800">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(totals.total)}</span>
            </div>
          </div>

          {/* Toggleable Live WhatsApp Message Preview */}
          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="w-full flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-[#111111] dark:hover:text-white py-1 cursor-pointer"
            >
              <span>WhatsApp Message Preview</span>
              <span className="inline-flex items-center gap-1">
                {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPreview ? 'Hide' : 'Show'}
              </span>
            </button>

            {showPreview && (
              <pre className="mt-2 p-3 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed">
                {previewMessage}
              </pre>
            )}
          </div>

          <WhatsAppOrderButton
            type="submit"
            label="Confirm Order on WhatsApp"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          />
        </div>
      </aside>
    </form>
  );
}

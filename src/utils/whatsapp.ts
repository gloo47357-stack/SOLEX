import { STORE_CONFIG } from '../config/store';
import { formatShoeSize, SizeSystem } from '../context/PreferencesContext';
import { CheckoutDraft, WhatsAppOrderItem } from '../types/product';

export interface WhatsAppOrderTotals {
  subtotal: number;
  shipping: number;
  total: number;
}

export interface WhatsAppValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function isValidWhatsAppPhone(phone: string): boolean {
  const digits = sanitizePhoneDigits(phone);
  return digits.length >= 7 && digits.length <= 15;
}

export function formatCurrency(amount: number): string {
  return `${STORE_CONFIG.currencySymbol}${amount.toLocaleString('en-US')}`;
}

export function calculateWhatsAppOrderTotals(items: WhatsAppOrderItem[]): WhatsAppOrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  if (items.length === 0) {
    return { subtotal: 0, shipping: 0, total: 0 };
  }
  const shipping =
    subtotal >= STORE_CONFIG.freeShippingThreshold ? 0 : STORE_CONFIG.shippingFee;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

export function formatProductDetailsLines(
  items: WhatsAppOrderItem[],
  sizeSystem: SizeSystem = 'US'
): string {
  return items
    .map((item, idx) => {
      const sizeLabel = formatShoeSize(item.size, sizeSystem);
      const unitStr = formatCurrency(item.unitPrice);
      const priceLine =
        item.quantity > 1
          ? `${unitStr} each (${formatCurrency(item.unitPrice * item.quantity)} total)`
          : unitStr;

      return [
        `${idx + 1}. ${item.brand} ${item.name}`,
        `   Size: ${sizeLabel}`,
        `   Color: ${item.colorName}`,
        `   Quantity: ${item.quantity}`,
        `   Price: ${priceLine}`,
      ].join('\n');
    })
    .join('\n\n');
}

export function getPaymentMethodLabel(method: CheckoutDraft['paymentMethod']): string {
  if (method === 'bank_transfer') return 'Bank Transfer';
  if (method === 'card_on_delivery') return 'Card on Delivery';
  return 'Cash on Delivery';
}

export function generateWhatsAppOrderMessage(params: {
  items: WhatsAppOrderItem[];
  customer: CheckoutDraft;
  sizeSystem?: SizeSystem;
}): string {
  const { items, customer, sizeSystem = 'US' } = params;
  const totals = calculateWhatsAppOrderTotals(items);
  const shippingText =
    totals.shipping === 0 ? `Free (${formatCurrency(0)})` : formatCurrency(totals.shipping);

  const lines = [
    `Hello! I want to place an order from ${STORE_CONFIG.storeName}. 👟`,
    '',
    'NEW SHOE ORDER',
    '',
    'Customer Details:',
    `Name: ${customer.fullName.trim()}`,
    `WhatsApp: ${customer.phone.trim()}`,
    `City: ${customer.city.trim()}`,
    `Address: ${customer.address.trim()}${customer.postalCode.trim() ? `, ${customer.postalCode.trim()}` : ''}`,
    '',
    'ORDER DETAILS:',
    formatProductDetailsLines(items, sizeSystem),
    '',
    'ORDER SUMMARY:',
    `Subtotal: ${formatCurrency(totals.subtotal)}`,
    `Shipping: ${shippingText}`,
    `Total: ${formatCurrency(totals.total)}`,
    '',
    `Payment Method: ${getPaymentMethodLabel(customer.paymentMethod)}`,
  ];

  if (customer.orderNotes.trim()) {
    lines.push('', `Order Notes: ${customer.orderNotes.trim()}`);
  }

  lines.push(
    '',
    'Please confirm product availability and delivery details.',
    '',
    'Thank you!'
  );

  return lines.join('\n');
}

export function validateWhatsAppOrder(params: {
  items: WhatsAppOrderItem[];
  customer: CheckoutDraft;
  storeWhatsAppNumber: string;
}): WhatsAppValidationResult {
  const { items, customer, storeWhatsAppNumber } = params;
  const errors: Record<string, string> = {};

  if (!items || items.length === 0) {
    errors.items = 'Add at least one shoe product before placing an order.';
  } else {
    for (const item of items) {
      if (!item.size || item.size <= 0) {
        errors.items = `Please select a shoe size for ${item.name}.`;
        break;
      }
      if (!item.colorName || !item.colorName.trim()) {
        errors.items = `Please select a color for ${item.name}.`;
        break;
      }
      if (!Number.isFinite(item.quantity) || item.quantity < 1) {
        errors.items = `Quantity for ${item.name} must be at least 1.`;
        break;
      }
    }
  }

  if (!customer.fullName.trim()) {
    errors.fullName = 'Customer full name is required.';
  }

  if (!customer.phone.trim()) {
    errors.phone = 'WhatsApp phone number is required.';
  } else if (!isValidWhatsAppPhone(customer.phone)) {
    errors.phone = 'Enter a valid WhatsApp number with country code (7–15 digits).';
  }

  if (!customer.city.trim()) {
    errors.city = 'City is required.';
  }

  if (!customer.address.trim()) {
    errors.address = 'Complete delivery address is required.';
  }

  const cleanStoreNumber = sanitizePhoneDigits(storeWhatsAppNumber);
  if (cleanStoreNumber.length < 7 || cleanStoreNumber.length > 15) {
    errors.storeNumber =
      'Store WhatsApp number is not configured. Enter a valid store number (country code + digits, without +) or set VITE_STORE_WHATSAPP_NUMBER.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function encodeWhatsAppMessage(message: string): string {
  return encodeURIComponent(message);
}

export function buildWhatsAppUrl(storeWhatsAppNumber: string, message: string): string {
  const digits = sanitizePhoneDigits(storeWhatsAppNumber);
  return `https://wa.me/${digits}?text=${encodeWhatsAppMessage(message)}`;
}

export function openWhatsAppChat(url: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

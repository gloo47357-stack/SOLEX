import { getStorageItem, STORAGE_KEYS } from '../utils/localStorage';

function normalizeWhatsAppDigits(raw: string | undefined): string {
  if (!raw) return '';
  return raw.replace(/[^\d]/g, '');
}

const envObj =
  typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
    : undefined;

const envWhatsAppNumber = normalizeWhatsAppDigits(
  envObj?.VITE_STORE_WHATSAPP_NUMBER
);

export const STORE_CONFIG = {
  storeName: 'SOLEX',
  currency: 'USD',
  currencySymbol: '$',
  shippingFee: 12,
  freeShippingThreshold: 150,
  whatsappNumber: envWhatsAppNumber,
  contact: {
    email: 'support@solex.example',
    phone: '+1 (503) 555-0194',
    address: '1120 NW Couch St, Suite 300, Portland, OR 97209',
    hours: 'Mon–Fri, 9:00 AM – 6:00 PM PT',
  },
} as const;

export function getEffectiveStoreWhatsAppNumber(): string {
  if (STORE_CONFIG.whatsappNumber) {
    return STORE_CONFIG.whatsappNumber;
  }
  const saved = getStorageItem<string>(STORAGE_KEYS.STORE_WHATSAPP_NUMBER, '');
  return normalizeWhatsAppDigits(saved);
}

export function isStoreWhatsAppConfigured(): boolean {
  return getEffectiveStoreWhatsAppNumber().length >= 7;
}

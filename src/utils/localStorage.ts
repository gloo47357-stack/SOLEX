export const STORAGE_KEYS = {
  CART: 'strideline_cart_v1',
  WISHLIST: 'strideline_wishlist_v1',
  RECENTLY_VIEWED: 'strideline_recently_viewed_v1',
  PREFERENCES: '3yofficial_preferences_v2',
  CHECKOUT_DRAFT: 'strideline_checkout_draft_v1',
  ORDERS: 'strideline_orders_v1',
  LILIAC_CHAT: 'solex_liliac_chat_v1',
  STORE_WHATSAPP_NUMBER: 'strideline_store_whatsapp_v1',
  SUPPORT_BOT_CHAT: 'solex_support_bot_chat_v1',
  SUPPORT_BOT_PREFS: '3yofficial_support_bot_prefs_v1',
} as const;

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getStorageItem<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setStorageItem<T>(key: string, value: T): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}

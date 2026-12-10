import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { Product } from '../types/product';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';

export type ThemeMode = 'light' | 'dark';
export type SizeSystem = 'US' | 'EU';

interface StoredPreferences {
  theme: ThemeMode;
  sizeSystem: SizeSystem;
  newsletterEmail: string | null;
}

const DEFAULT_PREFERENCES: StoredPreferences = {
  theme: 'dark',
  sizeSystem: 'US',
  newsletterEmail: null,
};

interface PreferencesContextValue {
  theme: ThemeMode;
  sizeSystem: SizeSystem;
  newsletterEmail: string | null;
  recentlyViewed: Product[];
  isHydrated: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSizeSystem: (system: SizeSystem) => void;
  setNewsletterEmail: (email: string) => void;
  recordProductView: (productId: string) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPreferences>(DEFAULT_PREFERENCES);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const savedPrefs = getStorageItem<StoredPreferences>(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    setPrefs({
      theme: savedPrefs.theme === 'light' ? 'light' : 'dark',
      sizeSystem: savedPrefs.sizeSystem === 'EU' ? 'EU' : 'US',
      newsletterEmail: typeof savedPrefs.newsletterEmail === 'string' ? savedPrefs.newsletterEmail : null,
    });

    const savedRecent = getStorageItem<string[]>(STORAGE_KEYS.RECENTLY_VIEWED, []);
    if (Array.isArray(savedRecent)) {
      setRecentIds(savedRecent.filter((id) => PRODUCTS.some((p) => p.id === id)).slice(0, 8));
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    setStorageItem(STORAGE_KEYS.PREFERENCES, prefs);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    }
  }, [prefs, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    setStorageItem(STORAGE_KEYS.RECENTLY_VIEWED, recentIds);
  }, [recentIds, isHydrated]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const setSizeSystem = useCallback((sizeSystem: SizeSystem) => {
    setPrefs((prev) => ({ ...prev, sizeSystem }));
  }, []);

  const setNewsletterEmail = useCallback((newsletterEmail: string) => {
    setPrefs((prev) => ({ ...prev, newsletterEmail }));
  }, []);

  const recordProductView = useCallback((productId: string) => {
    setRecentIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const recentlyViewed = useMemo(
    () =>
      recentIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentIds]
  );

  const value = useMemo(
    () => ({
      theme: prefs.theme,
      sizeSystem: prefs.sizeSystem,
      newsletterEmail: prefs.newsletterEmail,
      recentlyViewed,
      isHydrated,
      setTheme,
      toggleTheme,
      setSizeSystem,
      setNewsletterEmail,
      recordProductView,
    }),
    [prefs, recentlyViewed, isHydrated, setTheme, toggleTheme, setSizeSystem, setNewsletterEmail, recordProductView]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}

export function formatShoeSize(usSize: number, system: SizeSystem): string {
  if (system === 'US') return `US ${usSize}`;
  // Standard US Men's -> EU conversion approximation
  const eu = Math.round(usSize + 33);
  return `EU ${eu}`;
}

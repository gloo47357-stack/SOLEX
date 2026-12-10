import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { Product } from '../types/product';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistProducts: Product[];
  count: number;
  isHydrated: boolean;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const saved = getStorageItem<string[]>(STORAGE_KEYS.WISHLIST, []);
    if (Array.isArray(saved)) {
      setWishlistIds(saved.filter((id) => typeof id === 'string' && PRODUCTS.some((p) => p.id === id)));
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    setStorageItem(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds, isHydrated]);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`Removed ${product.name} from wishlist`, 'info');
          return prev.filter((id) => id !== product.id);
        }
        showToast(`Saved ${product.name} to wishlist`);
        return [product.id, ...prev];
      });
    },
    [showToast]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      showToast('Removed from wishlist', 'info');
    },
    [showToast]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds]
  );

  const value = useMemo(
    () => ({
      wishlistIds,
      wishlistProducts,
      count: wishlistProducts.length,
      isHydrated,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
    }),
    [wishlistIds, wishlistProducts, isHydrated, isInWishlist, toggleWishlist, removeFromWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}

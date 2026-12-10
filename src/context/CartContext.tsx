import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, getEffectivePrice } from '../data/products';
import { CartItem, Product, ProductColor } from '../types/product';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/localStorage';
import { useToast } from './ToastContext';

export interface HydratedCartItem extends CartItem {
  product: Product;
  unitPrice: number;
  lineTotal: number;
}

interface CartContextValue {
  items: HydratedCartItem[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingThreshold: number;
  isDrawerOpen: boolean;
  isHydrated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, size: number, color: ProductColor, quantity?: number, openSlideOver?: boolean) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING_FEE = 12;

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [rawItems, setRawItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { showToast } = useToast();

  // Initialize from Local Storage strictly after mount
  useEffect(() => {
    const saved = getStorageItem<CartItem[]>(STORAGE_KEYS.CART, []);
    if (Array.isArray(saved)) {
      const valid = saved.filter(
        (item) =>
          item &&
          typeof item.productId === 'string' &&
          typeof item.size === 'number' &&
          typeof item.quantity === 'number' &&
          item.quantity > 0 &&
          PRODUCTS.some((p) => p.id === item.productId)
      );
      setRawItems(valid);
    }
    setIsHydrated(true);
  }, []);

  // Sync changes back to Local Storage once hydrated
  useEffect(() => {
    if (!isHydrated) return;
    setStorageItem(STORAGE_KEYS.CART, rawItems);
  }, [rawItems, isHydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, size: number, color: ProductColor, quantity = 1, openSlideOver = true) => {
      const safeQty = Math.max(1, Math.min(quantity, product.stock));
      const key = `${product.id}__${size}__${color.name}`;

      setRawItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + safeQty, product.stock);
          return prev.map((i) => (i.key === key ? { ...i, quantity: nextQty } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            size,
            color,
            quantity: safeQty,
          },
        ];
      });

      showToast(`Added ${product.name} (US ${size}) to cart`);
      if (openSlideOver) {
        setIsDrawerOpen(true);
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (key: string) => {
      setRawItems((prev) => prev.filter((item) => item.key !== key));
      showToast('Removed item from cart', 'info');
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setRawItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setRawItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const product = PRODUCTS.find((p) => p.id === item.productId);
        const maxStock = product ? product.stock : 10;
        return { ...item, quantity: Math.min(quantity, maxStock) };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setRawItems([]);
  }, []);

  const items = useMemo<HydratedCartItem[]>(() => {
    return rawItems
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const unitPrice = getEffectivePrice(product);
        return {
          ...item,
          product,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is HydratedCartItem => x !== null);
  }, [rawItems]);

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.lineTotal, 0), [items]);
  const shipping = useMemo(() => {
    if (items.length === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [items.length, subtotal]);
  const total = subtotal + shipping;

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      shipping,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      isDrawerOpen,
      isHydrated,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      shipping,
      total,
      isDrawerOpen,
      isHydrated,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

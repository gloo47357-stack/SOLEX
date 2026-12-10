import { ShoppingBag, Check } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Product, ProductColor } from '../types/product';

interface AddToCartButtonProps {
  product: Product;
  selectedSize?: number;
  selectedColor?: ProductColor;
  quantity?: number;
  openDrawer?: boolean;
  label?: string;
  className?: string;
}

export function AddToCartButton({
  product,
  selectedSize,
  selectedColor,
  quantity = 1,
  openDrawer = true,
  label = 'Add to Cart',
  className = '',
}: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const size = selectedSize ?? product.availableSizes[Math.floor(product.availableSizes.length / 2)] ?? 9;
  const color = selectedColor ?? product.availableColors[0];
  const isOutOfStock = product.stock <= 0;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, size, color, quantity, openDrawer);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isOutOfStock}
      className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-medium text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        justAdded
          ? 'bg-emerald-700 text-white'
          : 'bg-[#111111] text-white hover:bg-[#FF6B35] dark:bg-white dark:text-[#111111] dark:hover:bg-[#FF6B35] dark:hover:text-white'
      } ${className}`}
    >
      {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
      <span>{isOutOfStock ? 'Out of Stock' : justAdded ? 'Added' : label}</span>
    </button>
  );
}

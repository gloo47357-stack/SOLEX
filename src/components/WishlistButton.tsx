import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { Product } from '../types/product';

interface WishlistButtonProps {
  product: Product;
  variant?: 'icon' | 'full';
  className?: string;
}

export function WishlistButton({ product, variant = 'icon', className = '' }: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product.id);

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={() => toggleWishlist(product)}
        aria-pressed={saved}
        className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
          saved
            ? 'border-[#FF6B35] bg-[#FF6B35]/10 text-[#FF6B35]'
            : 'border-neutral-300 dark:border-neutral-700 text-[#111111] dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
        } ${className}`}
      >
        <Heart className={`w-4 h-4 ${saved ? 'fill-[#FF6B35] text-[#FF6B35]' : ''}`} />
        <span>{saved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product);
      }}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      aria-pressed={saved}
      className={`w-9 h-9 rounded-full flex items-center justify-center bg-white/90 dark:bg-neutral-900/90 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#FF6B35] hover:text-[#FF6B35] transition-colors ${className}`}
    >
      <Heart className={`w-4 h-4 transition-transform duration-150 ${saved ? 'fill-[#FF6B35] text-[#FF6B35] scale-110' : ''}`} />
    </button>
  );
}

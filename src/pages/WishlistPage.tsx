import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { ShoeImage } from '../components/ShoeImage';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { getEffectivePrice } from '../data/products';
import { Product } from '../types/product';

export function WishlistPage() {
  const { wishlistProducts, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product: Product) => {
    const defaultSize =
      product.availableSizes[Math.floor(product.availableSizes.length / 2)] ?? 9;
    const defaultColor = product.availableColors[0];
    addToCart(product, defaultSize, defaultColor, 1, true);
    removeFromWishlist(product.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

      <div className="mt-4 pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white">
          Saved Wishlist
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">
          {wishlistProducts.length} saved {wishlistProducts.length === 1 ? 'pair' : 'pairs'} persisted in your browser.
        </p>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="py-20 text-center max-w-md mx-auto">
          <Heart className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">No saved shoes yet</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
            Tap the heart icon on any silhouette while browsing to save favorites for later.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white text-sm font-semibold transition-colors"
          >
            <span>Browse Footwear</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-8">
          {wishlistProducts.map((product) => {
            const effectivePrice = getEffectivePrice(product);
            return (
              <article
                key={product.id}
                className="flex flex-col bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="aspect-[4/3] bg-[#EFEFEF] dark:bg-neutral-900 overflow-hidden"
                >
                  <ShoeImage
                    src={product.images[0].src}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="p-4 flex flex-col flex-1 gap-3">
                  <div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {product.brand} · {product.category}
                    </p>
                    <Link
                      to={`/product/${product.id}`}
                      className="text-base font-bold text-[#111111] dark:text-white hover:text-[#FF6B35] transition-colors truncate block mt-0.5"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                      <span className="text-sm font-bold">${effectivePrice}</span>
                      {product.discountPrice !== null && (
                        <span className="text-xs text-neutral-400 line-through">
                          ${product.price}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleMoveToCart(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] hover:bg-[#FF6B35] dark:hover:bg-[#FF6B35] dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-red-500 hover:border-red-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

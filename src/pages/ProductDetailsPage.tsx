import { ShieldCheck, Star, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { ProductGallery } from '../components/ProductGallery';
import { ProductGrid } from '../components/ProductGrid';
import { ProductVariantSelector } from '../components/ProductVariantSelector';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { getDefaultProductVariant, getEffectivePrice, PRODUCTS } from '../data/products';
import { ProductVariant, WhatsAppOrderItem } from '../types/product';
import { getCachedSmartVariantResult } from '../utils/imageFetcherClient';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { recordProductView, recentlyViewed } = usePreferences();

  const product = useMemo(() => PRODUCTS.find((p) => p.id === id), [id]);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(() =>
    product ? getDefaultProductVariant(product) : undefined
  );
  const [selectedSize, setSelectedSize] = useState<number>(9);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedVariant(getDefaultProductVariant(product));
    setQuantity(1);
    setSelectedSize(
      product.availableSizes.includes(9.5)
        ? 9.5
        : product.availableSizes[Math.floor(product.availableSizes.length / 2)]
    );
    recordProductView(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, recordProductView]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold mb-3">Shoe Not Found</h1>
        <p className="text-neutral-500 dark:text-neutral-400 mb-6">
          The product you requested may have sold out or moved to a new seasonal drop.
        </p>
        <Link
          to="/shop"
          className="inline-flex px-6 py-3 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] text-sm font-semibold"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const activeVariant =
    (selectedVariant &&
      product.variants.find((v) => v.id === selectedVariant.id)) ??
    getDefaultProductVariant(product);

  const effectivePrice = activeVariant.price ?? getEffectivePrice(product);
  const savings =
    product.discountPrice !== null && activeVariant.price === undefined
      ? product.price - product.discountPrice
      : 0;

  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand)
  ).slice(0, 4);

  const otherRecentlyViewed = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, selectedSize, activeVariant, quantity, false);
    navigate('/checkout');
  };

  const handleWhatsAppOrder = () => {
    const cachedFetch = getCachedSmartVariantResult(product.id, activeVariant.color);
    const quickOrderItem: WhatsAppOrderItem = {
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image:
        activeVariant.images[0]?.src ??
        cachedFetch?.images[0]?.src ??
        product.images[0].src,
      size: selectedSize,
      colorName: activeVariant.color,
      colorHex: activeVariant.hex,
      quantity,
      unitPrice: effectivePrice,
    };
    navigate('/checkout', { state: { quickOrderItem } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="mb-8">
        <Breadcrumb
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop', to: '/shop' },
            { label: product.category, to: `/shop?category=${encodeURIComponent(product.category)}` },
            { label: product.name },
          ]}
        />
      </div>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Sticky Left Gallery */}
        <ProductGallery
          product={product}
          selectedVariant={activeVariant}
          onSelectVariant={setSelectedVariant}
          className="lg:col-span-7 lg:sticky lg:top-24"
        />

        {/* Right Purchase Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <span>
                {product.brand} <span aria-hidden="true">·</span> {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#111111] dark:text-white tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#FF6B35] text-[#FF6B35]" />
                {product.rating.toFixed(1)} ({product.reviews} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white mt-2">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-4 tabular-nums">
              <span className="text-2xl font-bold text-[#111111] dark:text-white">
                ${effectivePrice}
              </span>
              {savings > 0 && (
                <>
                  <span className="text-base text-neutral-400 line-through">
                    ${product.price}
                  </span>
                  <span className="text-xs font-semibold text-[#FF6B35]">
                    Save ${savings}
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {product.description}
          </p>

          {/* Technical Specifications */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-white dark:bg-[#161618] border border-neutral-200 dark:border-neutral-800">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Weight
              </p>
              <p className="text-sm font-semibold tabular-nums mt-0.5">{product.specs.weight}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Heel Drop
              </p>
              <p className="text-sm font-semibold tabular-nums mt-0.5">{product.specs.drop}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Upper
              </p>
              <p className="text-sm font-semibold truncate mt-0.5" title={product.specs.upper}>
                {product.specs.upper}
              </p>
            </div>
          </div>

          {/* Reusable Variant & Size Selection */}
          <ProductVariantSelector
            product={product}
            selectedVariant={activeVariant}
            onSelectVariant={setSelectedVariant}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
            quantity={quantity}
            onChangeQuantity={setQuantity}
            onBuyNow={handleBuyNow}
            onWhatsAppOrder={handleWhatsAppOrder}
          />

          {/* Assurance Points */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5 text-xs text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#FF6B35] shrink-0" />
              <span>Free express shipping on orders over $150.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#FF6B35] shrink-0" />
              <span>30-day wear-test return guarantee on all footwear.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-20 pt-14 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white mb-8">
          Related Silhouettes
        </h2>
        <ProductGrid products={relatedProducts} />
      </section>

      {/* Recently Viewed */}
      {otherRecentlyViewed.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200 dark:border-neutral-800">
          <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white mb-8">
            Recently Viewed
          </h2>
          <ProductGrid products={otherRecentlyViewed} />
        </section>
      )}
    </div>
  );
}

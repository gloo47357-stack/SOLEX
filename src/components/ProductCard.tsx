import { ChevronLeft, ChevronRight, Loader2, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDefaultProductVariant, getEffectivePrice } from '../data/products';
import { Product, WhatsAppOrderItem } from '../types/product';
import { AddToCartButton } from './AddToCartButton';
import { ColorSelector } from './ColorSelector';
import { ProductImage } from './ProductImage';
import { useSmartVariantImages } from './SmartImageFetcher';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    () => getDefaultProductVariant(product).id
  );
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  useEffect(() => {
    setSelectedVariantId(getDefaultProductVariant(product).id);
    setActiveImageIndex(0);
  }, [product]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    getDefaultProductVariant(product);

  const { images: resolvedImages, isLoading } = useSmartVariantImages(
    product,
    activeVariant
  );

  useEffect(() => {
    setActiveImageIndex(0);
  }, [activeVariant.id]);

  const safeIndex =
    activeImageIndex < resolvedImages.length ? activeImageIndex : 0;
  const primaryImage = resolvedImages[safeIndex] ?? resolvedImages[0];
  const baseEffectivePrice = getEffectivePrice(product);
  const effectivePrice = activeVariant.price ?? baseEffectivePrice;
  const discountPct =
    product.discountPrice !== null && activeVariant.price === undefined
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  const handleStepImage = (
    e: React.MouseEvent<HTMLButtonElement>,
    direction: -1 | 1
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (resolvedImages.length <= 1) return;
    setActiveImageIndex(
      (prev) => (prev + direction + resolvedImages.length) % resolvedImages.length
    );
  };

  const handleSelectAngle = (
    e: React.MouseEvent<HTMLButtonElement>,
    idx: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIndex(idx);
  };

  const handleQuickWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize =
      product.availableSizes[Math.floor(product.availableSizes.length / 2)] ?? 9;
    const quickOrderItem: WhatsAppOrderItem = {
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: primaryImage?.src ?? product.images[0].src,
      size: defaultSize,
      colorName: activeVariant.color,
      colorHex: activeVariant.hex,
      quantity: 1,
      unitPrice: effectivePrice,
    };
    navigate('/checkout', { state: { quickOrderItem } });
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-[#111115] border border-neutral-200 dark:border-neutral-800/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:hover:shadow-black/50">
      <div className="relative aspect-[4/3] bg-[#EFEFEF] dark:bg-neutral-900 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 p-4 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#FF6B35] mb-2" />
              <span className="text-[11px] font-medium">
                Loading {activeVariant.color} images...
              </span>
            </div>
          ) : (
            <ProductImage
              key={`${product.id}-${activeVariant.id}-${safeIndex}-${primaryImage?.src ?? ''}`}
              src={primaryImage?.src ?? ''}
              alt={primaryImage?.alt ?? `${product.name} — ${activeVariant.color}`}
              loading="lazy"
              fallbackLabel={`${product.name} (${activeVariant.color})`}
              unavailableReason={`Image unavailable (${activeVariant.color})`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
        </Link>

        {(discountPct > 0 || product.isNewArrival) && (
          <span className="absolute top-3 left-3 px-2 py-0.5 text-[11px] font-semibold tracking-wide bg-[#111111] text-white dark:bg-white dark:text-[#111111] rounded-sm pointer-events-none">
            {discountPct > 0 ? `Save ${discountPct}%` : 'New Arrival'}
          </span>
        )}

        <div className="absolute top-3 right-3">
          <WishlistButton product={product} />
        </div>

        {resolvedImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => handleStepImage(e, -1)}
              aria-label={`Previous ${product.name} angle`}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 dark:bg-black/70 text-[#111111] dark:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-white dark:hover:bg-black cursor-pointer shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => handleStepImage(e, 1)}
              aria-label={`Next ${product.name} angle`}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 dark:bg-black/70 text-[#111111] dark:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-white dark:hover:bg-black cursor-pointer shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              {resolvedImages.map((img, idx) => (
                <button
                  key={`${activeVariant.id}-dot-${img.angle}-${idx}`}
                  type="button"
                  onClick={(e) => handleSelectAngle(e, idx)}
                  aria-label={`View ${img.viewLabel} in ${activeVariant.color}`}
                  title={img.viewLabel}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    idx === safeIndex
                      ? 'w-4 bg-[#FF6B35]'
                      : 'w-1.5 bg-white/65 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="truncate">
            {product.brand} <span aria-hidden="true">·</span> {product.category}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-neutral-700 dark:text-neutral-300">
            <Star className="w-3.5 h-3.5 fill-[#FF6B35] text-[#FF6B35]" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="text-base font-semibold text-[#111111] dark:text-white hover:text-[#FF6B35] dark:hover:text-[#FF6B35] transition-colors truncate"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 tabular-nums mt-auto pt-1">
          <span className="text-[15px] font-bold text-[#111111] dark:text-white">
            ${effectivePrice}
          </span>
          {product.discountPrice !== null && activeVariant.price === undefined && (
            <span className="text-xs text-neutral-400 line-through">
              ${product.price}
            </span>
          )}
        </div>

        <ColorSelector
          compact
          variants={product.variants}
          selectedVariantId={activeVariant.id}
          onSelectVariant={(variant) => setSelectedVariantId(variant.id)}
        />

        <div className="flex items-center gap-2">
          <AddToCartButton
            product={product}
            selectedColor={activeVariant}
            className="flex-1 py-2.5 px-3 text-xs"
          />
          <button
            type="button"
            onClick={handleQuickWhatsApp}
            title={`Order ${product.name} (${activeVariant.color}) on WhatsApp`}
            aria-label={`Order ${product.name} (${activeVariant.color}) on WhatsApp`}
            className="p-2.5 rounded-lg bg-[#25D366] hover:bg-[#1EC75D] text-[#072613] transition-colors shrink-0 cursor-pointer"
          >
            <WhatsAppIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

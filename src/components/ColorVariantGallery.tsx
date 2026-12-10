import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Product, ProductImageView, ProductVariant } from '../types/product';
import { ProductImage } from './ProductImage';
import { ProductThumbnail } from './ProductThumbnail';
import { SmartImageFetcher, useSmartVariantImages } from './SmartImageFetcher';

export interface ColorVariantGalleryProps {
  product: Product;
  variant: ProductVariant;
  onSelectFallbackVariant?: (variant: ProductVariant) => void;
}

const preloadedUrls = new Set<string>();

function preloadImage(src: string): void {
  if (!src || preloadedUrls.has(src) || typeof window === 'undefined') return;
  preloadedUrls.add(src);
  const img = new window.Image();
  img.src = src;
}

export function ColorVariantGallery({
  product,
  variant,
  onSelectFallbackVariant,
}: ColorVariantGalleryProps) {
  const { images: resolvedImages } = useSmartVariantImages(product, variant);
  const variantKey = `${product.id}:${variant.id}`;
  const [fetchedOverride, setFetchedOverride] = useState<{
    key: string;
    images: ProductImageView[];
  } | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  const galleryImages =
    resolvedImages.length > 0
      ? resolvedImages
      : fetchedOverride?.key === variantKey
        ? fetchedOverride.images
        : [];

  // Reset to primary angle when product or variant changes
  useEffect(() => {
    setActiveImageIndex(0);
    if (galleryImages[0]?.src) {
      preloadImage(galleryImages[0].src);
    }
  }, [product.id, variant.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Preload adjacent thumbnails when active index changes
  useEffect(() => {
    const nextImg = galleryImages[activeImageIndex + 1];
    const prevImg = galleryImages[activeImageIndex - 1];
    if (nextImg?.src) preloadImage(nextImg.src);
    if (prevImg?.src) preloadImage(prevImg.src);
  }, [activeImageIndex, galleryImages]);

  const handleSelectThumbnail = useCallback(
    (index: number) => {
      if (!galleryImages[index]) return;
      setActiveImageIndex(index);
    },
    [galleryImages]
  );

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      if (galleryImages.length <= 1) return;
      const nextIndex =
        (activeImageIndex + direction + galleryImages.length) %
        galleryImages.length;
      handleSelectThumbnail(nextIndex);
    },
    [activeImageIndex, galleryImages.length, handleSelectThumbnail]
  );

  const handleImagesResolved = useCallback(
    (fetched: ProductImageView[]) => {
      if (fetched.length === 0) return;
      setFetchedOverride({ key: variantKey, images: fetched });
      setActiveImageIndex(0);
    },
    [variantKey]
  );

  const safeIndex =
    activeImageIndex < galleryImages.length ? activeImageIndex : 0;
  const activeImage = galleryImages[safeIndex];
  const currentImageUrl = activeImage?.src ?? '';
  const fallbackVariant = product.variants.find(
    (v) => v.images.length > 0 && v.id !== variant.id
  );

  return (
    <div className="space-y-4">
      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 relative group">
        {activeImage && currentImageUrl ? (
          <>
            <ProductImage
              key={`${variant.id}-${safeIndex}-${currentImageUrl}`}
              src={currentImageUrl}
              alt={activeImage.alt}
              loading="eager"
              fallbackLabel={`${product.name} (${variant.color})`}
              unavailableReason={`No ${variant.color} photograph uploaded yet`}
              className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
                activeImage.transformClass ?? ''
              }`}
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous angle"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 dark:bg-black/70 text-[#111111] dark:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-white dark:hover:bg-black cursor-pointer shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next angle"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 dark:bg-black/70 text-[#111111] dark:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 hover:bg-white dark:hover:bg-black cursor-pointer shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-md bg-white/90 dark:bg-black/80 text-xs font-medium text-[#111111] dark:text-white">
                {activeImage.viewLabel}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-white/90 dark:bg-black/80 text-xs font-medium tabular-nums text-neutral-700 dark:text-neutral-200">
                {variant.color} · {safeIndex + 1}/{galleryImages.length}
              </span>
            </div>
          </>
        ) : (
          <SmartImageFetcher
            product={product}
            variant={variant}
            onImagesResolved={handleImagesResolved}
            fallbackVariant={fallbackVariant}
            onSelectFallbackVariant={onSelectFallbackVariant}
          />
        )}
      </div>

      {galleryImages.length > 0 && (
        <div
          className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3"
          role="group"
          aria-label={`${product.name} ${variant.color} thumbnails`}
        >
          {galleryImages.map((img, idx) => (
            <ProductThumbnail
              key={`${variant.id}-${img.viewLabel}-${idx}`}
              image={img}
              index={idx}
              isSelected={idx === safeIndex}
              colorName={variant.color}
              onSelect={handleSelectThumbnail}
            />
          ))}
        </div>
      )}
    </div>
  );
}

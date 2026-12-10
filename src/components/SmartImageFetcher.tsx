import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Product, ProductImageView, ProductVariant } from '../types/product';
import {
  fetchSmartVariantImages,
  getCachedSmartVariantResult,
  SmartImageApiResult,
} from '../utils/imageFetcherClient';

export function useSmartVariantImages(
  product: Product,
  variant: ProductVariant
): {
  images: ProductImageView[];
  isLoading: boolean;
  apiResult: SmartImageApiResult | null;
  retry: () => void;
} {
  const [resolvedImages, setResolvedImages] = useState<ProductImageView[]>(
    variant.images
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiResult, setApiResult] = useState<SmartImageApiResult | null>(() =>
    getCachedSmartVariantResult(product.id, variant.color)
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (variant.images.length > 0) {
      setResolvedImages(variant.images);
      setIsLoading(false);
      setApiResult(null);
      return;
    }

    const cached = getCachedSmartVariantResult(product.id, variant.color);
    if (cached && cached.images.length > 0) {
      setResolvedImages(cached.images);
      setIsLoading(false);
      setApiResult(cached);
      return;
    }

    let cancelled = false;
    setResolvedImages([]);
    setIsLoading(true);

    void fetchSmartVariantImages(
      product.id,
      variant.color,
      product.name,
      product.brand
    ).then((res) => {
      if (cancelled) return;
      setApiResult(res);
      setResolvedImages(res.images);
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [product.id, product.name, product.brand, variant.id, variant.color, variant.images, attempt]);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  if (variant.images.length > 0) {
    return {
      images: variant.images,
      isLoading: false,
      apiResult: null,
      retry,
    };
  }

  return { images: resolvedImages, isLoading, apiResult, retry };
}

export interface SmartImageFetcherProps {
  product: Product;
  variant: ProductVariant;
  onImagesResolved?: (images: ProductImageView[]) => void;
  fallbackVariant?: ProductVariant;
  onSelectFallbackVariant?: (variant: ProductVariant) => void;
}

export function SmartImageFetcher({
  product,
  variant,
  onImagesResolved,
  fallbackVariant,
  onSelectFallbackVariant,
}: SmartImageFetcherProps) {
  const { images, isLoading, apiResult, retry } = useSmartVariantImages(
    product,
    variant
  );

  useEffect(() => {
    if (images.length > 0 && variant.images.length === 0) {
      onImagesResolved?.(images);
    }
  }, [images, variant.images.length, onImagesResolved]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-neutral-100 dark:bg-neutral-900">
        <Loader2 className="w-7 h-7 animate-spin text-[#FF6B35] mb-3" />
        <p className="text-sm font-semibold text-[#111111] dark:text-white">
          Searching verified images for {product.name} ({variant.color})
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs">
          Checking stored media and authorized product feeds without interrupting your browsing.
        </p>
      </div>
    );
  }

  const isUnconfigured = apiResult?.status === 'provider_not_configured';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-neutral-100 dark:bg-neutral-900">
      <AlertCircle className="w-7 h-7 text-neutral-400 dark:text-neutral-500 mb-2.5" />
      <p className="text-sm font-semibold text-[#111111] dark:text-white">
        {product.name} — {variant.color} image unavailable
      </p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 max-w-sm leading-relaxed">
        {isUnconfigured
          ? 'Automatic internet image fetching requires configuring a server-side search provider (GOOGLE_SEARCH_API_KEY + GOOGLE_SEARCH_CX, SERPAPI_API_KEY, or SUPPLIER_FEED_URL).'
          : apiResult?.message ||
            `No verified ${variant.color} product photographs are stored yet for this silhouette.`}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
        {!isUnconfigured && (
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-[#111111] dark:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Fetch</span>
          </button>
        )}
        {fallbackVariant && onSelectFallbackVariant && (
          <button
            type="button"
            onClick={() => onSelectFallbackVariant(fallbackVariant)}
            className="px-4 py-2 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            View {fallbackVariant.color} photographs
          </button>
        )}
      </div>
    </div>
  );
}

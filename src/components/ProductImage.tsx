import { useEffect, useState } from 'react';
import { isValidImageUrl } from '../utils/imageFetcherClient';

export interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  unavailableReason?: string;
  loading?: 'eager' | 'lazy';
}

export function ProductImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  unavailableReason = 'Image unavailable',
  loading = 'eager',
}: ProductImageProps) {
  const validInitial = isValidImageUrl(src) ? src : '';
  const [currentUrl, setCurrentUrl] = useState<string>(validInitial);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(validInitial));
  const [hasError, setHasError] = useState<boolean>(!validInitial);

  useEffect(() => {
    const nextUrl = isValidImageUrl(src) ? src : '';
    setCurrentUrl(nextUrl);
    setHasError(!nextUrl);
    setIsLoading(Boolean(nextUrl));
  }, [src]);

  if (hasError || !currentUrl) {
    return (
      <div
        role="img"
        aria-label={alt || unavailableReason}
        className={`w-full h-full flex flex-col items-center justify-center bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 p-4 text-center ${className}`}
      >
        <svg
          viewBox="0 0 120 64"
          className="w-16 h-9 mb-2 stroke-current fill-none opacity-55 shrink-0"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 46c0-4 2-10 6-14l14-14c4 6 12 10 22 10 8 0 14-4 18-8l18 14c8 4 18 6 18 12v4c0 3-2 5-5 5H17c-3 0-5-2-5-5Z" />
          <path d="M12 44h96" />
        </svg>
        {fallbackLabel && (
          <span className="text-xs font-semibold tracking-wide text-neutral-700 dark:text-neutral-200">
            {fallbackLabel}
          </span>
        )}
        <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mt-1">
          {unavailableReason}
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentUrl}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => setIsLoading(false)}
      onError={() => {
        // Prevent infinite error loops: permanently mark this URL errored until src changes
        setIsLoading(false);
        setHasError(true);
      }}
      className={`${className} transition-opacity duration-300 ease-out ${
        isLoading ? 'opacity-85' : 'opacity-100'
      }`}
    />
  );
}

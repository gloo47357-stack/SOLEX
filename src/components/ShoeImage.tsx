import { useEffect, useState } from 'react';

interface ShoeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  unavailableReason?: string;
  loading?: 'eager' | 'lazy';
}

export function ShoeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  unavailableReason = 'Image unavailable for this color',
  loading = 'eager',
}: ShoeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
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
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

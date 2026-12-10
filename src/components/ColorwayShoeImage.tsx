import { ProductColor } from '../types/product';
import { ProductImage } from './ProductImage';

interface ColorwayShoeImageProps {
  src: string;
  alt: string;
  color?: ProductColor;
  className?: string;
  fallbackLabel?: string;
  unavailableReason?: string;
  loading?: 'eager' | 'lazy';
}

export function ColorwayShoeImage({
  src,
  alt,
  color,
  className = '',
  fallbackLabel,
  unavailableReason,
  loading = 'eager',
}: ColorwayShoeImageProps) {
  const missingMsg =
    unavailableReason ??
    (color
      ? `Image unavailable (${color.name})`
      : 'Image unavailable');

  return (
    <ProductImage
      src={src}
      alt={color ? `${alt} — ${color.name}` : alt}
      loading={loading}
      fallbackLabel={fallbackLabel}
      unavailableReason={missingMsg}
      className={className}
    />
  );
}

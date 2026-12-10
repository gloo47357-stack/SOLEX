import { ProductImageView } from '../types/product';
import { ProductImage } from './ProductImage';

export interface ProductThumbnailProps {
  image: ProductImageView;
  index: number;
  isSelected: boolean;
  colorName: string;
  onSelect: (index: number) => void;
}

export function ProductThumbnail({
  image,
  index,
  isSelected,
  colorName,
  onSelect,
}: ProductThumbnailProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      aria-label={`View ${image.viewLabel} in ${colorName}`}
      aria-pressed={isSelected}
      className={`group/thumb relative aspect-[4/3] rounded-xl overflow-hidden bg-[#EFEFEF] dark:bg-neutral-900 border-2 transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-[#FF6B35] ring-2 ring-[#FF6B35]/30'
          : 'border-transparent hover:border-neutral-400 dark:hover:border-neutral-600'
      }`}
    >
      <ProductImage
        src={image.src}
        alt={image.alt}
        loading={index === 0 ? 'eager' : 'lazy'}
        className={`w-full h-full object-cover transition-transform duration-200 group-hover/thumb:scale-105 ${
          image.transformClass ?? ''
        }`}
      />
      <span className="sr-only">{image.viewLabel}</span>
    </button>
  );
}

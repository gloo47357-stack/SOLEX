import { useCallback, useEffect, useState } from 'react';
import { getDefaultProductVariant } from '../data/products';
import { Product, ProductVariant } from '../types/product';
import { ColorSelector } from './ColorSelector';
import { ColorVariantGallery } from './ColorVariantGallery';

export interface ProductGalleryProps {
  product: Product;
  selectedVariant?: ProductVariant;
  onSelectVariant?: (variant: ProductVariant) => void;
  showColorSwatches?: boolean;
  className?: string;
}

export function ProductGallery({
  product,
  selectedVariant: controlledVariant,
  onSelectVariant,
  showColorSwatches = false,
  className = '',
}: ProductGalleryProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product>(product);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    () => controlledVariant ?? getDefaultProductVariant(product)
  );

  useEffect(() => {
    setSelectedProduct(product);
    setSelectedVariant(controlledVariant ?? getDefaultProductVariant(product));
  }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (controlledVariant) {
      setSelectedVariant(controlledVariant);
    }
  }, [controlledVariant]);

  const handleVariantChange = useCallback(
    (variant: ProductVariant) => {
      setSelectedVariant(variant);
      onSelectVariant?.(variant);
    },
    [onSelectVariant]
  );

  return (
    <div className={`space-y-4 ${className}`}>
      <ColorVariantGallery
        product={selectedProduct}
        variant={selectedVariant}
        onSelectFallbackVariant={handleVariantChange}
      />

      {showColorSwatches && (
        <ColorSelector
          variants={selectedProduct.variants}
          selectedVariantId={selectedVariant.id}
          onSelectVariant={handleVariantChange}
        />
      )}
    </div>
  );
}

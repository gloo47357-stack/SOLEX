import { Check } from 'lucide-react';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { getEffectivePrice } from '../data/products';
import { Product, ProductVariant } from '../types/product';
import { AddToCartButton } from './AddToCartButton';
import { ColorSelector } from './ColorSelector';
import { QuantitySelector } from './QuantitySelector';
import { WhatsAppOrderButton } from './WhatsAppOrderButton';
import { WishlistButton } from './WishlistButton';

export interface ProductVariantSelectorProps {
  product: Product;
  selectedVariant: ProductVariant;
  onSelectVariant: (variant: ProductVariant) => void;
  selectedSize: number;
  onSelectSize: (size: number) => void;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  onBuyNow: () => void;
  onWhatsAppOrder: () => void;
}

export function ProductVariantSelector({
  product,
  selectedVariant,
  onSelectVariant,
  selectedSize,
  onSelectSize,
  quantity,
  onChangeQuantity,
  onBuyNow,
  onWhatsAppOrder,
}: ProductVariantSelectorProps) {
  const { sizeSystem, setSizeSystem } = usePreferences();

  const effectiveStock = selectedVariant.stock ?? product.stock;
  const variantPrice = selectedVariant.price ?? getEffectivePrice(product);

  return (
    <div className="space-y-6">
      {/* Colorway Swatches */}
      <div>
        <ColorSelector
          variants={product.variants}
          selectedVariantId={selectedVariant.id}
          onSelectVariant={onSelectVariant}
        />
        {selectedVariant.price !== undefined &&
          selectedVariant.price !== getEffectivePrice(product) && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 tabular-nums">
              {selectedVariant.color} edition price:{' '}
              <span className="font-semibold text-[#111111] dark:text-white">
                ${variantPrice}
              </span>
            </p>
          )}
      </div>

      {/* Size Selection */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Select Size ({sizeSystem})
          </span>
          <div className="inline-flex rounded-md border border-neutral-200 dark:border-neutral-800 p-0.5">
            {(['US', 'EU'] as const).map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => setSizeSystem(sys)}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                  sizeSystem === sys
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                    : 'text-neutral-500'
                }`}
              >
                {sys}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {product.availableSizes.map((sz) => {
            const selected = sz === selectedSize;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => onSelectSize(sz)}
                aria-pressed={selected}
                className={`py-2.5 rounded-lg border text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#FF6B35] bg-[#FF6B35] text-white'
                    : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-[#111111] dark:hover:border-white'
                }`}
              >
                {formatShoeSize(sz, sizeSystem).replace(`${sizeSystem} `, '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity & Actions */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Quantity
          </span>
          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1 tabular-nums">
            <Check className="w-3.5 h-3.5" />
            {effectiveStock} pairs in stock
          </span>
        </div>

        <div className="flex items-center gap-3">
          <QuantitySelector
            quantity={quantity}
            onChange={onChangeQuantity}
            max={effectiveStock}
          />
          <AddToCartButton
            product={product}
            selectedSize={selectedSize}
            selectedColor={selectedVariant}
            quantity={quantity}
            className="flex-1 py-3.5"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onBuyNow}
            className="py-3 px-5 rounded-lg bg-[#FF6B35] hover:bg-[#e85d2a] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Buy Now
          </button>
          <WishlistButton product={product} variant="full" />
        </div>

        <WhatsAppOrderButton
          label="Order on WhatsApp"
          onClick={onWhatsAppOrder}
          size="lg"
          className="w-full"
        />
      </div>
    </div>
  );
}

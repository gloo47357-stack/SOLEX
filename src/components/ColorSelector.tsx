import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductVariant } from '../types/product';
import { hexToRgb } from '../utils/shoeRecolor';

export interface ColorSelectorProps {
  variants: readonly ProductVariant[];
  selectedVariantId?: string;
  onSelectVariant?: (variant: ProductVariant) => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function ColorSelector({
  variants,
  selectedVariantId,
  onSelectVariant,
  label = 'Colorway',
  compact = false,
  className = '',
}: ColorSelectorProps) {
  const defaultVariant =
    variants.find((v) => v.images.length > 0) ?? variants[0];

  const [internalId, setInternalId] = useState<string>(
    () => selectedVariantId ?? defaultVariant?.id ?? ''
  );

  useEffect(() => {
    if (selectedVariantId) {
      setInternalId(selectedVariantId);
    }
  }, [selectedVariantId]);

  if (!variants.length) return null;

  const activeVariant =
    variants.find((v) => v.id === (selectedVariantId ?? internalId)) ??
    defaultVariant;

  const hasUploadedPhotos = activeVariant.images.length > 0;

  const handleSelect = (
    variant: ProductVariant,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (compact) {
      e.preventDefault();
      e.stopPropagation();
    }
    setInternalId(variant.id);
    onSelectVariant?.(variant);
  };

  if (compact) {
    return (
      <div className={className}>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={`Select color (${activeVariant.color})`}
        >
          {variants.map((variant) => {
            const isSelected = variant.id === activeVariant.id;
            const [cr, cg, cb] = hexToRgb(variant.hex);
            const isLightSwatch = 0.299 * cr + 0.587 * cg + 0.114 * cb > 165;

            return (
              <button
                key={variant.id}
                type="button"
                title={variant.color}
                aria-label={`Select color ${variant.color}`}
                aria-pressed={isSelected}
                onClick={(e) => handleSelect(variant, e)}
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-transform duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#FF6B35] ring-2 ring-[#FF6B35]/35 scale-110'
                    : 'border-neutral-300 dark:border-neutral-700 hover:scale-110'
                }`}
                style={{ backgroundColor: variant.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-2.5 h-2.5 stroke-[3] ${
                      isLightSwatch ? 'text-[#111111]' : 'text-white'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-2">
          Color:{' '}
          <span className="font-medium text-neutral-700 dark:text-neutral-200">
            {activeVariant.color}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between text-xs mb-2.5">
        <span className="font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {label}
        </span>
        <span className="font-semibold text-[#111111] dark:text-white">
          {activeVariant.color}
        </span>
      </div>

      <div
        className="flex flex-wrap items-center gap-2.5 sm:gap-3"
        role="group"
        aria-label="Shoe color options"
      >
        {variants.map((variant) => {
          const isSelected = variant.id === activeVariant.id;
          const [cr, cg, cb] = hexToRgb(variant.hex);
          const isLightSwatch = 0.299 * cr + 0.587 * cg + 0.114 * cb > 165;

          return (
            <button
              key={variant.id}
              type="button"
              onClick={(e) => handleSelect(variant, e)}
              aria-label={`Select color ${variant.color}`}
              aria-pressed={isSelected}
              title={variant.color}
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-transform duration-200 cursor-pointer ${
                isSelected
                  ? 'border-[#FF6B35] ring-2 ring-[#FF6B35]/30 scale-105'
                  : 'border-neutral-300 dark:border-neutral-700 hover:scale-105'
              }`}
            >
              <span
                className="w-7 h-7 rounded-full border border-black/15 flex items-center justify-center"
                style={{ backgroundColor: variant.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-3.5 h-3.5 stroke-[3] ${
                      isLightSwatch ? 'text-[#111111]' : 'text-white'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

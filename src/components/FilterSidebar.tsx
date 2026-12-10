import { RotateCcw } from 'lucide-react';
import { formatShoeSize, usePreferences } from '../context/PreferencesContext';
import { ALL_COLOR_GROUPS, ALL_SIZES, BRANDS, CATEGORIES } from '../data/products';

export interface ShopFilters {
  category: string;
  brand: string;
  size: number | null;
  colorGroup: string;
  maxPrice: number;
}

interface FilterSidebarProps {
  filters: ShopFilters;
  onChange: (next: ShopFilters) => void;
  onReset: () => void;
  activeCount: number;
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  activeCount,
}: FilterSidebarProps) {
  const { sizeSystem } = usePreferences();

  return (
    <aside aria-label="Product filters" className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <h2 className="text-sm font-bold tracking-wide uppercase text-[#111111] dark:text-white">
          Filters {activeCount > 0 && <span className="text-[#FF6B35] tabular-nums">({activeCount})</span>}
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#FF6B35] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          {['All', ...CATEGORIES.map((c) => c.name)].map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChange({ ...filters, category: cat })}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
          Brand
        </h3>
        <div className="flex flex-col gap-1.5">
          {['All', ...BRANDS].map((brand) => {
            const active = filters.brand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onChange({ ...filters, brand })}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                }`}
              >
                {brand === 'All' ? 'All Brands' : brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
          Size ({sizeSystem})
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {ALL_SIZES.map((sz) => {
            const active = filters.size === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => onChange({ ...filters, size: active ? null : sz })}
                className={`py-2 px-1 text-xs font-medium rounded-md border tabular-nums transition-colors ${
                  active
                    ? 'border-[#FF6B35] bg-[#FF6B35] text-white'
                    : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:border-[#111111] dark:hover:border-neutral-400'
                }`}
              >
                {formatShoeSize(sz, sizeSystem).replace(`${sizeSystem} `, '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
          Colorway
        </h3>
        <div className="flex flex-col gap-1.5">
          {['All', ...ALL_COLOR_GROUPS].map((group) => {
            const active = filters.colorGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => onChange({ ...filters, colorGroup: group })}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                }`}
              >
                {group === 'All' ? 'All Colors' : group}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Max Price
          </h3>
          <span className="text-sm font-semibold tabular-nums text-[#111111] dark:text-white">
            Up to ${filters.maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={250}
          step={10}
          value={filters.maxPrice}
          aria-label="Maximum price filter"
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-[#FF6B35] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-neutral-400 tabular-nums mt-1">
          <span>$100</span>
          <span>$250</span>
        </div>
      </div>
    </aside>
  );
}

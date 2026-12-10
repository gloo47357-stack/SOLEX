import { ArrowUpDown } from 'lucide-react';

export type SortOption = 'popularity' | 'newest' | 'price-asc' | 'price-desc';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <div className="inline-flex items-center gap-2 shrink-0">
      <ArrowUpDown className="w-4 h-4 text-neutral-500 dark:text-neutral-400" aria-hidden="true" />
      <label htmlFor="sort-select" className="sr-only">
        Sort products
      </label>
      <select
        id="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="px-3 py-2 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[#111111] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF6B35]/40 focus:border-[#FF6B35] cursor-pointer"
      >
        <option value="popularity">Sort: Popularity</option>
        <option value="newest">Sort: Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
    </div>
  );
}

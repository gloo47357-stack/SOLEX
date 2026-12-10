import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { FilterSidebar, ShopFilters } from '../components/FilterSidebar';
import { ProductGrid } from '../components/ProductGrid';
import { SearchBar } from '../components/SearchBar';
import { SortDropdown, SortOption } from '../components/SortDropdown';
import { getEffectivePrice, matchesColorGroup, PRODUCTS } from '../data/products';

const DEFAULT_FILTERS: ShopFilters = {
  category: 'All',
  brand: 'All',
  size: null,
  colorGroup: 'All',
  maxPrice: 250,
};

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'popularity'
  );
  const [filters, setFilters] = useState<ShopFilters>({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') || 'All',
    brand: searchParams.get('brand') || 'All',
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params into state when navigated externally (e.g. Navbar search or Category link)
  useEffect(() => {
    const qParam = searchParams.get('q') ?? '';
    const catParam = searchParams.get('category') || 'All';
    const brandParam = searchParams.get('brand') || 'All';
    const sortParam = (searchParams.get('sort') as SortOption) || 'popularity';

    setSearchQuery(qParam);
    setSortBy(sortParam);
    setFilters((prev) => ({
      ...prev,
      category: catParam,
      brand: brandParam,
    }));
  }, [searchParams]);

  const handleReset = () => {
    setSearchQuery('');
    setSortBy('popularity');
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'All') count++;
    if (filters.brand !== 'All') count++;
    if (filters.size !== null) count++;
    if (filters.colorGroup !== 'All') count++;
    if (filters.maxPrice < 250) count++;
    return count;
  }, [filters]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = PRODUCTS.filter((product) => {
      if (query) {
        const matchName = product.name.toLowerCase().includes(query);
        const matchBrand = product.brand.toLowerCase().includes(query);
        const matchCat = product.category.toLowerCase().includes(query);
        if (!matchName && !matchBrand && !matchCat) return false;
      }

      if (filters.category !== 'All' && product.category !== filters.category) return false;
      if (filters.brand !== 'All' && product.brand !== filters.brand) return false;
      if (filters.size !== null && !product.availableSizes.includes(filters.size)) return false;
      if (
        filters.colorGroup !== 'All' &&
        !product.availableColors.some((c) => matchesColorGroup(c.name, filters.colorGroup))
      ) {
        return false;
      }
      if (getEffectivePrice(product) > filters.maxPrice) return false;

      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
      if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
      if (sortBy === 'newest') {
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return b.rating - a.rating;
      }
      // Popularity
      return b.reviews - a.reviews;
    });
  }, [searchQuery, filters, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop' },
            ...(filters.category !== 'All' ? [{ label: filters.category }] : []),
          ]}
        />
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white">
            {filters.category === 'All' ? 'All Footwear' : `${filters.category} Shoes`}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">
            Showing {filteredProducts.length} of {PRODUCTS.length} models
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full sm:w-64"
          />
          <SortDropdown value={sortBy} onChange={setSortBy} />
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-medium bg-white dark:bg-neutral-900"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleReset}
              activeCount={activeFilterCount}
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <ProductGrid
            products={filteredProducts}
            columns={3}
            emptyMessage="No shoes match your selected filters."
          />
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-full max-w-xs bg-white dark:bg-[#141416] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <span className="font-display text-lg font-bold">Filter Footwear</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              onReset={handleReset}
              activeCount={activeFilterCount}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-8 w-full py-3 rounded-lg bg-[#FF6B35] text-white text-sm font-semibold"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

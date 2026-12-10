import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryCard } from '../components/CategoryCard';
import { HeroSection } from '../components/HeroSection';
import { Newsletter } from '../components/Newsletter';
import { ProductGrid } from '../components/ProductGrid';
import { ScrollReveal } from '../components/ScrollReveal';
import { ShoeImage } from '../components/ShoeImage';
import { Testimonials } from '../components/Testimonials';
import { usePreferences } from '../context/PreferencesContext';
import { CATEGORIES, PRODUCTS } from '../data/products';

export function HomePage() {
  const { recentlyViewed } = usePreferences();
  const [spotlightTab, setSpotlightTab] = useState<'featured' | 'new' | 'bestsellers'>('featured');

  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured).slice(0, 4);
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);

  const activeProducts =
    spotlightTab === 'new'
      ? newArrivals
      : spotlightTab === 'bestsellers'
      ? bestSellers
      : featuredProducts;

  return (
    <div>
      <HeroSection />

      {/* Categories Section */}
      <section id="categories" className="relative py-16 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
                  Disciplines
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white [text-wrap:balance]">
                  Shop by Category
                </h2>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] dark:text-white hover:text-[#FF6B35] transition-colors whitespace-nowrap shrink-0"
              >
                <span>All Categories</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CATEGORIES.map((cat, idx) => (
              <ScrollReveal key={cat.name} delay={idx * 75}>
                <CategoryCard {...cat} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured / New Arrivals / Best Sellers Collection */}
      <section className="relative py-16 lg:py-20 bg-white dark:bg-[#0B0B0E] border-y border-neutral-200 dark:border-neutral-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-2">
                  Curated Rotation
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white [text-wrap:balance]">
                  {spotlightTab === 'featured'
                    ? 'Featured Footwear'
                    : spotlightTab === 'new'
                    ? 'New Arrivals'
                    : 'Best-Selling Shoes'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div
                  className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
                  role="tablist"
                  aria-label="Collection spotlight tabs"
                >
                  {[
                    { id: 'featured' as const, label: 'Featured' },
                    { id: 'new' as const, label: 'New Arrivals' },
                    { id: 'bestsellers' as const, label: 'Best Sellers' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={spotlightTab === tab.id}
                      onClick={() => setSpotlightTab(tab.id)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        spotlightTab === tab.id
                          ? 'bg-white dark:bg-[#1E1E22] text-[#111111] dark:text-white shadow-sm'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-[#111111] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] dark:text-white hover:text-[#FF6B35] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View All {PRODUCTS.length}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ProductGrid products={activeProducts} />

          {/* Secondary Quick Highlights Row: New Arrivals + Best Sellers side-by-side summary */}
          <div className="mt-14 pt-12 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 lg:grid-cols-2 gap-10">
            <ScrollReveal delay={40}>
              <div>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display text-xl font-bold text-[#111111] dark:text-white">
                    Latest Drops
                  </h3>
                  <Link
                    to="/shop?sort=newest"
                    className="text-xs font-semibold text-[#FF6B35] hover:underline"
                  >
                    Shop New Arrivals
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {newArrivals.slice(0, 2).map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.id}`}
                      className="group flex items-center gap-3.5 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-[#F8F8F8] dark:bg-[#161618] hover:border-[#FF6B35] transition-all duration-300 hover:-translate-y-0.5"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-white dark:bg-neutral-900 shrink-0">
                        <ShoeImage
                          src={item.images[0].src}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.brand}</p>
                        <p className="text-sm font-semibold truncate text-[#111111] dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-sm font-bold tabular-nums text-[#FF6B35] mt-0.5">
                          ${item.discountPrice ?? item.price}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display text-xl font-bold text-[#111111] dark:text-white">
                    Most Popular
                  </h3>
                  <Link
                    to="/shop?sort=popularity"
                    className="text-xs font-semibold text-[#FF6B35] hover:underline"
                  >
                    Shop Best Sellers
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {bestSellers.slice(0, 2).map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.id}`}
                      className="group flex items-center gap-3.5 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-[#F8F8F8] dark:bg-[#161618] hover:border-[#FF6B35] transition-all duration-300 hover:-translate-y-0.5"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-white dark:bg-neutral-900 shrink-0">
                        <ShoeImage
                          src={item.images[0].src}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {item.reviews} reviews
                        </p>
                        <p className="text-sm font-semibold truncate text-[#111111] dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-sm font-bold tabular-nums text-[#111111] dark:text-white mt-0.5">
                          ${item.discountPrice ?? item.price}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Recently Viewed Products (Persisted in Local Storage) */}
      {recentlyViewed.length > 0 && (
        <section className="py-14 border-t border-neutral-200 dark:border-neutral-800 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF6B35] mb-1">
                    Your History
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white">
                    Recently Viewed
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#FF6B35] transition-colors"
                >
                  Browse Catalog
                </Link>
              </div>
            </ScrollReveal>
            <ProductGrid products={recentlyViewed.slice(0, 4)} />
          </div>
        </section>
      )}

      <Testimonials />
      <Newsletter />
    </div>
  );
}

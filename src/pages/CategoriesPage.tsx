import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGrid } from '../components/ProductGrid';
import { ScrollReveal } from '../components/ScrollReveal';
import { CATEGORIES, PRODUCTS } from '../data/products';

export function CategoriesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-14">
      <ScrollReveal>
        <div>
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} />
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] dark:text-white mt-4">
            Footwear Categories
          </h1>
          <p className="text-sm sm:text-base text-neutral-500 dark:text-neutral-400 mt-2 max-w-2xl">
            Every SOLEX silhouette is engineered for a distinct surface and movement profile—from carbon-plated race roads to Italian leather studio staples.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {CATEGORIES.map((cat, idx) => (
          <ScrollReveal key={cat.name} delay={idx * 75}>
            <CategoryCard {...cat} />
          </ScrollReveal>
        ))}
      </div>

      {CATEGORIES.map((cat) => {
        const topPicks = PRODUCTS.filter((p) => p.category === cat.name).slice(0, 4);
        return (
          <section key={cat.name} className="pt-10 border-t border-neutral-200 dark:border-neutral-800">
            <ScrollReveal>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white">
                    {cat.name} Highlights
                  </h2>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF6B35] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>Shop All {cat.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </ScrollReveal>
            <ProductGrid products={topPicks} />
          </section>
        );
      })}
    </div>
  );
}

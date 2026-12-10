import { Product } from '../types/product';
import { ProductCard } from './ProductCard';
import { ScrollReveal } from './ScrollReveal';

interface ProductGridProps {
  products: Product[];
  emptyMessage?: string;
  columns?: 3 | 4;
}

export function ProductGrid({
  products,
  emptyMessage = 'No shoes match your current selection.',
  columns = 4,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="py-16 px-6 text-center border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#161618]">
        <p className="text-base font-medium text-[#111111] dark:text-white mb-1">
          {emptyMessage}
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Try clearing some filters or searching for a different brand or silhouette.
        </p>
      </div>
    );
  }

  const gridCols =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className={`grid ${gridCols} gap-6`}>
      {products.map((product, idx) => (
        <ScrollReveal key={product.id} delay={(idx % columns) * 65} className="h-full">
          <ProductCard product={product} />
        </ScrollReveal>
      ))}
    </div>
  );
}

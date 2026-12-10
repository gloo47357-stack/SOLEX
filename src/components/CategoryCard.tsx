import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ShoeImage } from './ShoeImage';

interface CategoryCardProps {
  name: string;
  subtitle: string;
  image: string;
  count: number;
}

export function CategoryCard({ name, subtitle, image, count }: CategoryCardProps) {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(name)}`}
      className="group relative flex flex-col bg-white dark:bg-[#111115] border border-neutral-200 dark:border-neutral-800/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="aspect-[4/3] bg-[#EFEFEF] dark:bg-neutral-900 overflow-hidden">
        <ShoeImage
          src={image}
          alt={`${name} footwear collection`}
          fallbackLabel={name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-[#111111] dark:text-white group-hover:text-[#FF6B35] transition-colors">
              {name}
            </h3>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {count} styles
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
            {subtitle}
          </p>
        </div>
        <ArrowUpRight
          className="w-4 h-4 text-neutral-400 group-hover:text-[#FF6B35] shrink-0 mt-1 transition-colors"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

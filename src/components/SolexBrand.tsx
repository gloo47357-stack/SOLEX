export const SOLEX_LOGO_SRC = '/assets/aistudio/Screenshot_2026-12-07_164852_80a8dc2d.png';

interface SolexBrandProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  suffix?: string;
  className?: string;
  textClassName?: string;
  suffixClassName?: string;
}

const IMG_SIZE_MAP = {
  xs: 'h-8',
  sm: 'h-11',
  md: 'h-14',
  lg: 'h-16 sm:h-[72px]',
} as const;

export function SolexBrand({
  size = 'md',
  suffix,
  className = '',
  textClassName = '',
  suffixClassName = '',
}: SolexBrandProps) {
  return (
    <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <img
        src={SOLEX_LOGO_SRC}
        alt="SOLEX"
        width={175}
        height={95}
        className={`${IMG_SIZE_MAP[size]} w-auto aspect-[175/95] rounded-lg bg-black object-contain border border-neutral-800/80 shadow-xs shrink-0`}
      />
      {suffix && (
        <span
          className={
            suffixClassName ||
            `text-xs font-semibold uppercase tracking-[0.16em] ${textClassName}`
          }
        >
          {suffix}
        </span>
      )}
    </span>
  );
}

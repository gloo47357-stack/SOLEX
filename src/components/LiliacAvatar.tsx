interface LiliacAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LiliacAvatar({ size = 'md', className = '' }: LiliacAvatarProps) {
  const dims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';

  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br from-[#9333EA] via-[#7C3AED] to-[#111111] p-[1.5px] shrink-0 shadow-sm ${className}`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-full bg-[#111111] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-[#7C3AED]/30 via-transparent to-[#C084FC]/30" />
        <svg
          viewBox="0 0 32 32"
          className="w-3/5 h-3/5 relative z-10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Stylized sneaker wing + L monogram */}
          <path
            d="M7 20.5C7 17.5 9.5 14 13 12L17 9.5C18.5 12.2 21.2 13.5 24.5 13.5C25.2 13.5 25.8 14.1 25.8 14.8V17.5C25.8 19.4 24.2 21 22.3 21H7.8C7.35 21 7 20.78 7 20.5Z"
            stroke="#E9D5FF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 8.5L13.5 6L15 8.5L17.5 7L16 9.8"
            stroke="#A855F7"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

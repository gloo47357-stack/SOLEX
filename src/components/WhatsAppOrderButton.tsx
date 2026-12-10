import { WhatsAppIcon } from './WhatsAppIcon';

interface WhatsAppOrderButtonProps {
  label?: 'Order on WhatsApp' | 'Confirm Order on WhatsApp';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function WhatsAppOrderButton({
  label = 'Order on WhatsApp',
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  size = 'md',
}: WhatsAppOrderButtonProps) {
  const padding =
    size === 'sm'
      ? 'px-3 py-2 text-xs'
      : size === 'lg'
      ? 'px-6 py-3.5 text-sm'
      : 'px-5 py-3 text-sm';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-[#25D366] hover:bg-[#1EC75D] text-[#072613] shadow-xs ${padding} ${className}`}
    >
      <WhatsAppIcon className={size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span>{label}</span>
    </button>
  );
}

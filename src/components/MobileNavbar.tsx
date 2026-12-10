import { Heart, ShoppingBag, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { SearchBar } from './SearchBar';
import { SolexBrand } from './SolexBrand';

interface MobileNavbarProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Contact', to: '/contact' },
];

export function MobileNavbar({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: MobileNavbarProps) {
  const location = useLocation();
  const { itemCount, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 md:hidden flex"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xs bg-white dark:bg-[#141416] text-[#111111] dark:text-white h-full flex flex-col p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <Link to="/" onClick={onClose}>
            <SolexBrand size="sm" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-2 rounded-lg text-neutral-500 hover:text-[#111111] dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onSubmit={() => {
              onSearchSubmit();
              onClose();
            }}
          />
        </div>

        <nav className="flex flex-col gap-1 flex-1" aria-label="Mobile links">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                  active
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-[#FF6B35]'
                    : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-3">
          <Link
            to="/wishlist"
            onClick={onClose}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-medium"
          >
            <Heart className="w-4 h-4" />
            <span className="tabular-nums">Wishlist ({wishlistCount})</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              onClose();
              openDrawer();
            }}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#111111] text-white dark:bg-white dark:text-[#111111] text-sm font-medium"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Cart ({itemCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
}

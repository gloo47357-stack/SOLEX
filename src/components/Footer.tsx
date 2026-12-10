import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext';
import { SolexBrand } from './SolexBrand';

export function Footer() {
  const { theme, toggleTheme, sizeSystem, setSizeSystem } = usePreferences();

  return (
    <footer className="bg-white dark:bg-[#060608] border-t border-neutral-200 dark:border-neutral-800/80 text-neutral-600 dark:text-neutral-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link
              to="/"
              className="inline-flex text-[#111111] dark:text-white hover:opacity-90 transition-opacity"
            >
              <SolexBrand size="md" />
            </Link>
            <p className="text-sm leading-relaxed mt-3 max-w-xs">
              Modern performance running, court, training, and street footwear crafted for clarity, grip, and enduring comfort.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-[#111111] dark:text-white hover:border-[#FF6B35] transition-colors cursor-pointer"
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>

              <div className="inline-flex rounded-lg border border-neutral-200 dark:border-neutral-800 p-0.5">
                {(['US', 'EU'] as const).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => setSizeSystem(sys)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      sizeSystem === sys
                        ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                        : 'text-neutral-500 hover:text-[#111111] dark:hover:text-white'
                    }`}
                  >
                    {sys}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#111111] dark:text-white mb-4">
              Shop Footwear
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shop" className="hover:text-[#FF6B35] transition-colors">
                  All Shoes
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Running" className="hover:text-[#FF6B35] transition-colors">
                  Running
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Lifestyle" className="hover:text-[#FF6B35] transition-colors">
                  Lifestyle
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Basketball" className="hover:text-[#FF6B35] transition-colors">
                  Basketball
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Training" className="hover:text-[#FF6B35] transition-colors">
                  Training
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#111111] dark:text-white mb-4">
              Account & Bag
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/cart" className="hover:text-[#FF6B35] transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#FF6B35] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#FF6B35] transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#FF6B35] transition-colors">
                  Browse Categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#111111] dark:text-white mb-4">
              Company & Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#FF6B35] transition-colors">
                  About SOLEX
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#FF6B35] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>support@solex.example</li>
              <li className="tabular-nums">+1 (503) 555-0194</li>
              <li>Portland, OR · Mon–Fri 9am–6pm PT</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 mt-10 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <SolexBrand size="xs" />
            <span>© {new Date().getFullYear()} Footwear Co. All rights reserved.</span>
          </div>
          <p className="text-neutral-500">Demo storefront · Local Storage cart & wishlist persistence</p>
        </div>
      </div>
    </footer>
  );
}

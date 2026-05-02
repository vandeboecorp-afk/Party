import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Heart, Phone, Menu, X, Search, ChevronDown, ChevronRight,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import MobileMenu from './MobileMenu';

interface NavChild {
  label: string;
  href: string;
}
interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

const SHOP_NAV: NavItem[] = [
  {
    label: 'Balloons',
    href: '/balloons',
    children: [
      { label: 'All Balloons', href: '/balloons' },
      { label: 'Balloon Bouquets', href: '/balloons/bouquets' },
      { label: 'Latex Balloons', href: '/category/latex-balloons' },
      { label: 'Foil Balloons', href: '/category/foil-balloons' },
      { label: 'Balloon Menu', href: '/balloon-menu' },
      { label: 'Balloon Book', href: '/balloon-book' },
    ],
  },
  { label: 'Birthdays', href: '/birthdays' },
  { label: 'Party Supplies', href: '/party-supplies' },
  {
    label: 'Themes & Occasions',
    href: '/themes-occasions',
    children: [
      { label: 'All Themes', href: '/themes-occasions' },
      { label: 'Graduation', href: '/category/graduation' },
      { label: 'Baby Shower', href: '/category/baby-shower' },
      { label: 'Wedding', href: '/category/wedding' },
      { label: 'Anniversary', href: '/category/anniversary' },
      { label: 'Quinceanera', href: '/category/quinceanera' },
    ],
  },
  { label: 'Seasonal', href: '/seasonal' },
  { label: 'Shop by Color', href: '/shop-by-color' },
  { label: 'Costumes', href: '/costumes' },
  { label: 'Custom Printing', href: '/custom-printing' },
];

const INFO_NAV: NavItem[] = [
  { label: 'Delivery', href: '/delivery' },
  { label: 'Color Chart', href: '/color-chart' },
  { label: 'Store Locations', href: '/locations' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

function DesktopNavItem({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isActive = location.pathname.startsWith(item.href) && item.href !== '/';

  if (!item.children) {
    return (
      <Link
        to={item.href}
        className={cn(
          'text-sm font-semibold whitespace-nowrap px-1 py-1 border-b-2 transition-colors hover:text-party-pink',
          isActive ? 'text-party-pink border-party-pink' : 'text-gray-700 border-transparent',
        )}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        className={cn(
          'flex items-center gap-0.5 text-sm font-semibold whitespace-nowrap px-1 py-1 border-b-2 transition-colors hover:text-party-pink',
          isActive ? 'text-party-pink border-party-pink' : 'text-gray-700 border-transparent',
        )}
      >
        {item.label}
        <ChevronDown className="h-3.5 w-3.5 mt-0.5" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-fade-in">
          {item.children!.map(child => (
            <Link
              key={child.href}
              to={child.href}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-party-pink-50 hover:text-party-pink transition-colors"
            >
              <ChevronRight className="h-3 w-3 text-gray-400" />
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const cartStore = useCartStore();
  const wishlistItems = useWishlistStore(s => s.items);
  const cartCount = cartStore.getItemCount();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  const solidBg = scrolled || !isHomePage || mobileOpen;

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          solidBg ? 'bg-white shadow-md' : 'bg-transparent',
        )}
      >
        {/* Top bar */}
        <div className="bg-party-pink text-white">
          <div className="container-xl flex items-center justify-between py-1.5">
            <a
              href="tel:8133247325"
              className="flex items-center gap-1.5 text-xs font-semibold hover:text-yellow-200 transition-colors"
            >
              <Phone className="h-3 w-3" />
              813-324-7325
            </a>
            <p className="text-xs font-medium hidden sm:block">
              🎉 Brandon's favorite party store — Serving Tampa Bay for over 10 years!
            </p>
            <div className="flex items-center gap-3 text-xs">
              <Link to="/delivery" className="hover:text-yellow-200 transition-colors">Delivery</Link>
              <Link to="/locations" className="hover:text-yellow-200 transition-colors">Locations</Link>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <div className="container-xl">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-10 h-10 bg-party-pink rounded-full flex items-center justify-center shadow-party">
                <span className="text-white text-lg font-black">P</span>
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-black text-party-pink leading-none font-display">
                  Party Planet
                </div>
                <div className="text-xs font-bold text-gray-500 leading-none tracking-wide">
                  BRANDON
                </div>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav
              className="hidden xl:flex items-center gap-4 flex-1 justify-center"
              aria-label="Main navigation"
            >
              {SHOP_NAV.map(item => (
                <DesktopNavItem key={item.href} item={item} />
              ))}
            </nav>

            {/* Right icons */}
            <div className="flex items-center gap-1 flex-shrink-0">
              {/* Search toggle */}
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    autoFocus
                    type="search"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-40 sm:w-56 px-3 py-1.5 text-sm border border-gray-300 rounded-l-full focus:outline-none focus:border-party-pink"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-party-pink text-white rounded-r-full hover:bg-party-pink-dark transition-colors"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="ml-1 p-1.5 text-gray-500 hover:text-gray-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className={cn(
                    'p-2 rounded-full transition-colors',
                    solidBg ? 'text-gray-600 hover:text-party-pink hover:bg-gray-100' : 'text-white hover:bg-white/20',
                  )}
                  aria-label="Search"
                >
                  <Search className="h-5 w-5" />
                </button>
              )}

              {/* Wishlist */}
              {!searchOpen && (
                <Link
                  to="/wishlist"
                  className={cn(
                    'relative p-2 rounded-full transition-colors',
                    solidBg ? 'text-gray-600 hover:text-party-pink hover:bg-gray-100' : 'text-white hover:bg-white/20',
                  )}
                  aria-label={`Wishlist, ${wishlistItems.length} items`}
                >
                  <Heart className="h-5 w-5" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-party-pink text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none px-0.5">
                      {wishlistItems.length > 99 ? '99+' : wishlistItems.length}
                    </span>
                  )}
                </Link>
              )}

              {/* Cart */}
              {!searchOpen && (
                <button
                  onClick={cartStore.toggleCart}
                  className={cn(
                    'relative p-2 rounded-full transition-colors',
                    solidBg ? 'text-gray-600 hover:text-party-pink hover:bg-gray-100' : 'text-white hover:bg-white/20',
                  )}
                  aria-label={`Cart, ${cartCount} items`}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-party-pink text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none px-0.5">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </button>
              )}

              {/* Hamburger */}
              {!searchOpen && (
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className={cn(
                    'xl:hidden p-2 rounded-full transition-colors',
                    solidBg ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/20',
                  )}
                  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        shopNav={SHOP_NAV}
        infoNav={INFO_NAV}
      />
    </>
  );
}

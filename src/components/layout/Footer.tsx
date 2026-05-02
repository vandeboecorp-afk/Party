import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, Facebook, Instagram, Youtube, Heart } from 'lucide-react';

const SHOP_LINKS = [
  { label: 'Balloons', href: '/balloons' },
  { label: 'Balloon Bouquets', href: '/balloons/bouquets' },
  { label: 'Birthdays', href: '/birthdays' },
  { label: 'Party Supplies', href: '/party-supplies' },
  { label: 'Themes & Occasions', href: '/themes-occasions' },
  { label: 'Seasonal', href: '/seasonal' },
  { label: 'Costumes', href: '/costumes' },
  { label: 'Custom Printing', href: '/custom-printing' },
];

const SERVICE_LINKS = [
  { label: 'Balloon Menu', href: '/balloon-menu' },
  { label: 'Balloon Book', href: '/balloon-book' },
  { label: 'Delivery', href: '/delivery' },
  { label: 'Shop by Color', href: '/shop-by-color' },
  { label: 'Color Chart', href: '/color-chart' },
  { label: 'Store Locations', href: '/locations' },
];

const COMPANY_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Returns & Refunds', href: '/returns' },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* Main footer */}
      <div className="container-xl py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-party-pink rounded-full flex items-center justify-center shadow-party flex-shrink-0">
                <span className="text-white text-xl font-black">P</span>
              </div>
              <div>
                <p className="text-xl font-black text-white font-display">Party Planet</p>
                <p className="text-xs font-bold text-party-pink uppercase tracking-widest">Brandon</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-5 text-gray-400">
              Your one-stop shop for balloons, party supplies, costumes, and custom printing in Brandon, Florida.
              Proudly serving the Tampa Bay area for over 10 years.
            </p>
            <div className="space-y-2.5">
              <a
                href="tel:8133247325"
                className="flex items-center gap-2.5 text-sm hover:text-party-pink transition-colors"
              >
                <Phone className="h-4 w-4 text-party-pink flex-shrink-0" />
                <span className="font-semibold">813-324-7325</span>
              </a>
              <Link
                to="/locations"
                className="flex items-center gap-2.5 text-sm hover:text-party-pink transition-colors"
              >
                <MapPin className="h-4 w-4 text-party-pink flex-shrink-0" />
                <span>Brandon, Florida</span>
              </Link>
              <a
                href="mailto:info@partyplanetbrandon.com"
                className="flex items-center gap-2.5 text-sm hover:text-party-pink transition-colors"
              >
                <Mail className="h-4 w-4 text-party-pink flex-shrink-0" />
                <span>info@partyplanetbrandon.com</span>
              </a>
            </div>
            {/* Social links */}
            <div className="flex items-center gap-3 mt-5">
              <a
                href="https://facebook.com/partyplanetbrandon"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-party-pink transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/partyplanetbrandon"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-party-pink transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com/partyplanetbrandon"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-party-pink transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop column */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-widest mb-4">Shop</h3>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map(link => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm hover:text-party-pink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services column */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-widest mb-4">Services</h3>
            <ul className="space-y-2.5">
              {SERVICE_LINKS.map(link => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm hover:text-party-pink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company column */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-widest mb-4">Company</h3>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map(link => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm hover:text-party-pink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Trust badges */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="text-green-400">✓</span>
                <span>Secure checkout via WooCommerce</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="text-green-400">✓</span>
                <span>Local delivery in Brandon & Tampa Bay</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="text-green-400">✓</span>
                <span>In-store pickup available</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="container-xl py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Party Planet Brandon. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="h-3 w-3 text-party-pink" /> in Brandon, FL
          </p>
        </div>
      </div>
    </footer>
  );
}

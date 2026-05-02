import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Phone, MapPin, Truck } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavChild { label: string; href: string; }
interface NavItem { label: string; href: string; children?: NavChild[]; }

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  shopNav: NavItem[];
  infoNav: NavItem[];
}

function MobileNavItem({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div className="border-b border-gray-100 last:border-0">
      {hasChildren ? (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center justify-between w-full px-4 py-3.5 text-gray-800 font-semibold text-base"
          >
            {item.label}
            {expanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
          </button>
          {expanded && (
            <div className="bg-gray-50 border-t border-gray-100">
              {item.children!.map(child => (
                <Link
                  key={child.href}
                  to={child.href}
                  onClick={onClose}
                  className="block px-8 py-2.5 text-sm text-gray-600 hover:text-party-pink hover:bg-party-pink-50 transition-colors"
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </>
      ) : (
        <Link
          to={item.href}
          onClick={onClose}
          className="block px-4 py-3.5 text-gray-800 font-semibold text-base hover:text-party-pink hover:bg-party-pink-50 transition-colors"
        >
          {item.label}
        </Link>
      )}
    </div>
  );
}

export default function MobileMenu({ isOpen, onClose, shopNav, infoNav }: MobileMenuProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/40 z-40 xl:hidden transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 left-0 h-full w-[85vw] max-w-sm bg-white shadow-2xl z-50 xl:hidden',
          'flex flex-col overflow-hidden transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-party-pink text-white flex-shrink-0">
          <div>
            <p className="text-lg font-black font-display">Party Planet Brandon</p>
            <p className="text-xs font-medium opacity-90">Your Party Starts Here</p>
          </div>
          <a href="tel:8133247325" className="flex flex-col items-center gap-0.5 text-white/90 hover:text-white">
            <Phone className="h-5 w-5" />
            <span className="text-[10px] font-semibold">Call Us</span>
          </a>
        </div>

        {/* Nav items */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 pt-3 pb-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Shop</p>
          </div>
          {shopNav.map(item => (
            <MobileNavItem key={item.href} item={item} onClose={onClose} />
          ))}

          <div className="px-4 pt-4 pb-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Info & Services</p>
          </div>
          {infoNav.map(item => (
            <MobileNavItem key={item.href} item={item} onClose={onClose} />
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 flex-shrink-0 bg-gray-50 space-y-2">
          <a
            href="tel:8133247325"
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-party-pink transition-colors"
          >
            <Phone className="h-4 w-4 text-party-pink" />
            813-324-7325
          </a>
          <Link
            to="/locations"
            onClick={onClose}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-party-pink transition-colors"
          >
            <MapPin className="h-4 w-4 text-party-pink" />
            Store Locations
          </Link>
          <Link
            to="/delivery"
            onClick={onClose}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-party-pink transition-colors"
          >
            <Truck className="h-4 w-4 text-party-pink" />
            Delivery Info
          </Link>
        </div>
      </div>
    </>
  );
}

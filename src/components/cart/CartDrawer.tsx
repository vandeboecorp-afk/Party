import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { cn, formatPrice } from '../../lib/utils';
import { useCartStore } from '../../store/cartStore';
import { goToCheckout } from '../../lib/woocommerce';
import type { WCCartItem } from '../../lib/types';

function CartItemRow({ item }: { item: WCCartItem }) {
  const { updateItem, removeItem } = useCartStore();
  const quantityDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQuantityChange = (newQty: number) => {
    if (newQty < 1) {
      removeItem(item.key);
      return;
    }
    const max = item.quantity_limits?.maximum || 999;
    const min = item.quantity_limits?.minimum || 1;
    const clamped = Math.max(min, Math.min(max, newQty));
    if (quantityDebounce.current) clearTimeout(quantityDebounce.current);
    quantityDebounce.current = setTimeout(() => updateItem(item.key, clamped), 400);
  };

  const image = item.images[0];
  const { totals } = item;
  const lineTotal = formatPrice(
    totals.line_total,
    totals.currency_minor_unit,
    totals.currency_prefix,
    totals.currency_suffix,
  );

  return (
    <div className="flex gap-3 py-4 border-b border-gray-100 last:border-0">
      {/* Image */}
      <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
        {image ? (
          <img src={image.src} alt={image.alt || item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingBag className="h-6 w-6" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/product/${item.id}`}
          className="text-sm font-semibold text-gray-800 hover:text-party-pink transition-colors line-clamp-2 leading-tight"
        >
          {item.name}
        </Link>

        {/* Variation attributes */}
        {item.variation.length > 0 && (
          <p className="text-xs text-gray-500 mt-0.5">
            {item.variation.map(v => `${v.attribute.replace('pa_', '')}: ${v.value}`).join(', ')}
          </p>
        )}

        {/* Quantity stepper + remove */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border border-gray-200 rounded-full">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-party-pink transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="px-2 text-sm font-semibold text-gray-800 min-w-[2ch] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-party-pink transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900">{lineTotal}</span>
            <button
              onClick={() => removeItem(item.key)}
              className="text-gray-400 hover:text-red-500 transition-colors p-1"
              aria-label="Remove item"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { cart, isOpen, isLoading, error, closeCart } = useCartStore();
  const items = cart?.items ?? [];
  const totals = cart?.totals;

  const subtotal = totals
    ? formatPrice(totals.total_items, totals.currency_minor_unit, totals.currency_prefix, totals.currency_suffix)
    : '$0.00';

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/40 z-50 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col',
          'transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-party-pink" />
            <h2 className="font-bold text-gray-900 text-lg">
              Your Cart
              {items.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({items.reduce((s, i) => s + i.quantity, 0)} items)
                </span>
              )}
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mx-4 mt-3 p-3 bg-red-50 text-red-700 text-sm rounded-xl">
            {error}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5">
          {isLoading && items.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-party-pink border-t-transparent" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-20 h-20 bg-party-pink-50 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag className="h-10 w-10 text-party-pink" />
              </div>
              <p className="text-gray-700 font-semibold mb-1">Your cart is empty</p>
              <p className="text-gray-400 text-sm mb-5">Add some amazing party supplies!</p>
              <Link to="/shop" onClick={closeCart} className="btn-primary text-sm">
                Shop Now
              </Link>
            </div>
          ) : (
            <div>
              {items.map(item => (
                <CartItemRow key={item.key} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer: totals + CTAs */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-4 flex-shrink-0 space-y-3 bg-gray-50">
            {/* Promo block */}
            <div className="bg-party-pink-50 border border-party-pink-100 rounded-xl px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-party-pink">🚚 Local delivery starting at $30</span>
            </div>

            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700">Subtotal</span>
              <span className="font-bold text-gray-900 text-lg">{subtotal}</span>
            </div>
            <p className="text-xs text-gray-500 -mt-1">
              Taxes and shipping calculated at checkout
            </p>

            {/* Checkout CTA */}
            <button
              onClick={goToCheckout}
              className="w-full btn-primary flex items-center justify-center gap-2 text-base py-3.5"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            {/* View cart link */}
            <Link
              to="/cart"
              onClick={closeCart}
              className="block w-full text-center py-2.5 text-sm font-semibold text-party-pink hover:text-party-pink-dark transition-colors"
            >
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

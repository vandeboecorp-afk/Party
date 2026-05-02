import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { goToCheckout } from '../lib/woocommerce';
import { formatPrice } from '../lib/utils';
import EmptyState from '../components/ui/EmptyState';
import type { WCCartItem } from '../lib/types';

function CartItemRow({ item }: { item: WCCartItem }) {
  const { updateItem, removeItem } = useCartStore();
  const image = item.images[0];
  const { totals } = item;

  const lineTotal = formatPrice(
    totals.line_total,
    totals.currency_minor_unit,
    totals.currency_prefix,
    totals.currency_suffix,
  );

  const unitPrice = formatPrice(
    item.prices.price,
    item.prices.currency_minor_unit,
    item.prices.currency_prefix,
    item.prices.currency_suffix,
  );

  return (
    <div className="flex gap-4 py-5 border-b border-gray-100 last:border-0">
      {/* Image */}
      <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
        {image ? (
          <img src={image.src} alt={image.alt || item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingBag className="h-8 w-8" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <Link
            to={`/product/${item.id}`}
            className="font-semibold text-gray-900 hover:text-party-pink transition-colors leading-tight line-clamp-2"
          >
            {item.name}
          </Link>
          {item.variation.length > 0 && (
            <p className="text-sm text-gray-500 mt-0.5">
              {item.variation.map(v => `${v.attribute.replace('pa_', '')}: ${v.value}`).join(', ')}
            </p>
          )}
          <p className="text-sm text-gray-500 mt-0.5">{unitPrice} each</p>
        </div>

        {/* Quantity */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center border border-gray-200 rounded-full">
            <button
              onClick={() => {
                if (item.quantity <= 1) removeItem(item.key);
                else updateItem(item.key, item.quantity - 1);
              }}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-party-pink transition-colors"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="px-3 text-sm font-bold text-gray-900 min-w-[2rem] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => updateItem(item.key, item.quantity + 1)}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-party-pink transition-colors"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <span className="font-bold text-gray-900 min-w-[4rem] text-right">{lineTotal}</span>

          <button
            onClick={() => removeItem(item.key)}
            className="text-gray-400 hover:text-red-500 transition-colors p-1"
            aria-label="Remove"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  const { cart, isLoading, error } = useCartStore();
  const items = cart?.items ?? [];
  const totals = cart?.totals;

  const fmt = (v: string) => totals
    ? formatPrice(v, totals.currency_minor_unit, totals.currency_prefix, totals.currency_suffix)
    : '$0.00';

  if (!isLoading && items.length === 0) {
    return (
      <div className="pt-[104px]">
        <EmptyState
          icon={<ShoppingBag className="h-12 w-12" />}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Start shopping!"
          cta={{ label: 'Browse Products', href: '/shop' }}
          className="py-24"
        />
      </div>
    );
  }

  return (
    <div className="pt-[104px]">
      <div className="container-xl py-10">
        <h1 className="text-3xl font-black text-gray-900 font-display mb-8">Shopping Cart</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-card p-6">
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-party-pink border-t-transparent" />
                </div>
              ) : (
                items.map(item => <CartItemRow key={item.key} item={item} />)
              )}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Link to="/shop" className="flex items-center gap-2 text-sm font-semibold text-party-pink hover:text-party-pink-dark transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>

              {totals && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">{fmt(totals.total_items)}</span>
                  </div>
                  {parseInt(totals.total_discount) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>−{fmt(totals.total_discount)}</span>
                    </div>
                  )}
                  {parseInt(totals.total_shipping) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping</span>
                      <span className="font-semibold">{fmt(totals.total_shipping)}</span>
                    </div>
                  )}
                  {parseInt(totals.total_tax) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax</span>
                      <span className="font-semibold">{fmt(totals.total_tax)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span className="text-party-pink">{fmt(totals.total_price)}</span>
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-3">
                <button
                  onClick={goToCheckout}
                  className="w-full btn-primary py-3.5 text-base flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="bg-party-pink-50 rounded-xl p-3 text-xs text-center text-gray-600">
                  🔒 Secure checkout powered by WooCommerce.<br />
                  Taxes and delivery calculated at checkout.
                </div>
              </div>

              {/* Trust */}
              <div className="mt-4 space-y-1.5 pt-4 border-t border-gray-100">
                {[
                  '✓ Local delivery to Brandon & Tampa Bay',
                  '✓ In-store pickup available',
                  '✓ Easy returns on eligible items',
                ].map(t => (
                  <p key={t} className="text-xs text-gray-500">{t}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Truck, Shield, RefreshCw, Phone } from 'lucide-react';
import { useProduct, useRelatedProducts } from '../hooks/useProduct';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { formatPrice, needsNativeCheckout } from '../lib/utils';
import ProductGallery from '../components/product/ProductGallery';
import ProductOptions from '../components/product/ProductOptions';
import { StarRating } from '../components/ui/Badge';
import Badge from '../components/ui/Badge';
import { PageLoadingSpinner } from '../components/ui/LoadingSpinner';
import ProductGrid from '../components/product/ProductGrid';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading, error } = useProduct(slug);
  const cartStore = useCartStore();
  const wishlistStore = useWishlistStore();

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedMessage, setAddedMessage] = useState('');

  // Initialize attribute defaults when product loads
  const initAttrs = useMemo(() => {
    if (!product?.attributes) return {};
    const init: Record<string, string> = {};
    for (const attr of product.attributes) {
      if (attr.has_variations) {
        const defaultTerm = attr.terms.find(t => t.slug) ?? attr.terms[0];
        if (defaultTerm) init[attr.taxonomy || attr.name] = defaultTerm.slug;
      }
    }
    return init;
  }, [product?.id]);

  // Merge: initAttrs are defaults, selectedAttrs are user overrides
  const resolvedAttrs = { ...initAttrs, ...selectedAttrs };

  // Find matching variation from resolved attributes
  const matchedVariation = useMemo(() => {
    if (!product?.variations?.length) return null;
    return product.variations.find(v =>
      v.attributes.every(a => {
        const key = a.attribute.startsWith('pa_') ? a.attribute : `pa_${a.attribute.toLowerCase()}`;
        return (
          resolvedAttrs[key] === a.value ||
          resolvedAttrs[a.attribute] === a.value
        );
      }),
    ) ?? null;
  }, [product?.variations, resolvedAttrs]);

  const allAttrsSelected = product?.attributes.filter(a => a.has_variations).every(attr => {
    const key = attr.taxonomy || attr.name;
    return !!resolvedAttrs[key];
  }) ?? true;

  const isWishlisted = product ? wishlistStore.isWishlisted(product.id) : false;

  const { data: relatedProducts = [], isLoading: relatedLoading } = useRelatedProducts(
    product?.id,
    product?.categories[0]?.id,
    4,
  );

  if (isLoading) return <div className="pt-[104px]"><PageLoadingSpinner /></div>;

  if (error || !product) {
    return (
      <div className="pt-[104px] container-xl py-16 text-center">
        <p className="text-2xl font-bold text-gray-700 mb-4">Product not found</p>
        <Link to="/shop" className="btn-primary">Browse All Products</Link>
      </div>
    );
  }

  // For products that require native WooCommerce (bundles, composites, etc.)
  if (needsNativeCheckout(product)) {
    window.location.href = product.permalink;
    return null;
  }

  const { prices } = product;
  const fmt = (v: string) => formatPrice(v, prices.currency_minor_unit, prices.currency_prefix, prices.currency_suffix);
  const isOnSale = product.on_sale && prices.sale_price && prices.sale_price !== prices.regular_price;
  const displayPrice = prices.price_range
    ? `${fmt(prices.price_range.min_amount)} – ${fmt(prices.price_range.max_amount)}`
    : fmt(prices.price);

  const handleAttrChange = (attribute: string, value: string) => {
    setSelectedAttrs(prev => ({ ...prev, [attribute]: value }));
  };

  const handleAddToCart = async () => {
    if (addingToCart) return;
    if (product.type === 'variable' && !allAttrsSelected) return;

    setAddingToCart(true);
    try {
      const variation = product.type === 'variable' ? resolvedAttrs : undefined;
      const productId = (product.type === 'variable' && matchedVariation)
        ? matchedVariation.id
        : product.id;
      await cartStore.addItem(productId, quantity, variation);
      setAddedMessage('Added to cart!');
      setTimeout(() => setAddedMessage(''), 3000);
    } catch {
      // Error handled in store
    } finally {
      setAddingToCart(false);
    }
  };

  const canAddToCart =
    product.is_in_stock &&
    product.purchasable &&
    (product.type !== 'variable' || (allAttrsSelected && !!matchedVariation));

  return (
    <div className="pt-[104px]">
      <div className="container-xl py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-party-pink transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-party-pink transition-colors">Shop</Link>
          {product.categories[0] && (
            <>
              <span>/</span>
              <Link to={`/category/${product.categories[0].slug}`} className="hover:text-party-pink transition-colors">
                {product.categories[0].name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 font-medium line-clamp-1">{product.name}</span>
        </nav>

        {/* Product layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
          {/* Gallery */}
          <ProductGallery images={product.images} productName={product.name} />

          {/* Product info */}
          <div>
            {/* Category */}
            {product.categories[0] && (
              <Link
                to={`/category/${product.categories[0].slug}`}
                className="text-sm font-bold text-party-pink uppercase tracking-wide hover:text-party-pink-dark transition-colors"
              >
                {product.categories[0].name}
              </Link>
            )}

            {/* Name */}
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1 mb-3 font-display leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {(parseFloat(product.average_rating) > 0 || product.review_count > 0) && (
              <div className="flex items-center gap-3 mb-3">
                <StarRating rating={product.average_rating} count={product.review_count} size="md" />
                <span className="text-sm text-gray-500">({product.review_count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="mb-4">
              {isOnSale ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-party-pink">
                    {fmt(prices.sale_price)}
                  </span>
                  <span className="text-xl text-gray-400 line-through">{fmt(prices.regular_price)}</span>
                  <Badge variant="sale">Sale</Badge>
                </div>
              ) : (
                <span className="text-3xl font-black text-gray-900">{displayPrice}</span>
              )}
            </div>

            {/* Stock status */}
            <div className="mb-4">
              {product.is_in_stock ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  In Stock
                </span>
              ) : product.is_on_backorder ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-yellow-700 bg-yellow-50 px-3 py-1 rounded-full">
                  Available on Backorder
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 bg-red-50 px-3 py-1 rounded-full">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Short description */}
            {product.short_description && (
              <div
                className="text-gray-600 text-sm leading-relaxed mb-5 prose-sm"
                dangerouslySetInnerHTML={{ __html: product.short_description }}
              />
            )}

            {/* Variable product options */}
            {product.type === 'variable' && product.attributes.length > 0 && (
              <div className="mb-5 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <ProductOptions
                  attributes={product.attributes}
                  selected={resolvedAttrs}
                  onChange={handleAttrChange}
                />
                {!allAttrsSelected && (
                  <p className="text-xs text-orange-600 font-medium mt-2">
                    Please select all options before adding to cart.
                  </p>
                )}
              </div>
            )}

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-3 mb-4">
              {/* Quantity */}
              <div className="flex items-center border-2 border-gray-200 rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg"
                >
                  −
                </button>
                <span className="px-3 text-base font-bold text-gray-900 min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg"
                >
                  +
                </button>
              </div>

              {/* Add to cart */}
              <button
                onClick={handleAddToCart}
                disabled={!canAddToCart || addingToCart}
                className={`flex-1 py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
                  !canAddToCart
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : addingToCart
                    ? 'bg-party-pink/70 text-white cursor-wait'
                    : addedMessage
                    ? 'bg-green-500 text-white'
                    : 'bg-party-pink text-white hover:bg-party-pink-dark active:scale-98 shadow-party hover:shadow-lg'
                }`}
              >
                {addingToCart ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Adding…
                  </>
                ) : addedMessage ? (
                  <>✓ {addedMessage}</>
                ) : (
                  <>🛒 Add to Cart</>
                )}
              </button>

              {/* Wishlist */}
              <button
                onClick={() => wishlistStore.toggle(product)}
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 ${
                  isWishlisted
                    ? 'border-party-pink bg-party-pink-50 text-party-pink'
                    : 'border-gray-200 text-gray-400 hover:border-party-pink hover:text-party-pink'
                }`}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Trust chips */}
            <div className="flex flex-wrap gap-3 py-4 border-t border-gray-100 mb-4">
              {[
                { icon: <Truck className="h-4 w-4" />, text: 'Delivery from $30' },
                { icon: <Shield className="h-4 w-4" />, text: 'Secure Checkout' },
                { icon: <RefreshCw className="h-4 w-4" />, text: 'Easy Returns' },
                { icon: <Phone className="h-4 w-4" />, text: '813-324-7325' },
              ].map(item => (
                <div key={item.text} className="flex items-center gap-1.5 text-xs text-gray-600 font-medium">
                  <span className="text-party-pink">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>

            {/* SKU + categories */}
            <div className="text-xs text-gray-400 space-y-1 border-t border-gray-100 pt-4">
              {product.sku && <p>SKU: {product.sku}</p>}
              {product.categories.length > 0 && (
                <p>
                  Categories:{' '}
                  {product.categories.map((cat, i) => (
                    <span key={cat.id}>
                      {i > 0 && ', '}
                      <Link to={`/category/${cat.slug}`} className="hover:text-party-pink">
                        {cat.name}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Product description */}
        {product.description && (
          <div className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-5">Product Details</h2>
            <div
              className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
        )}

        {/* Related products */}
        {(relatedProducts.length > 0 || relatedLoading) && (
          <div className="mt-14 pt-8 border-t border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">You Might Also Like</h2>
            <ProductGrid
              products={relatedProducts}
              isLoading={relatedLoading}
              columns={4}
              showCategory
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { cn, formatPrice, needsNativeCheckout } from '../../lib/utils';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import type { WCProduct } from '../../lib/types';
import { StarRating } from '../ui/Badge';
import Badge from '../ui/Badge';

interface ProductCardProps {
  product: WCProduct;
  showCategory?: boolean;
  priority?: boolean;
  className?: string;
}

function PriceDisplay({ product }: { product: WCProduct }) {
  const { prices } = product;
  const { currency_minor_unit: minor, currency_prefix: prefix, currency_suffix: suffix } = prices;
  const fmt = (v: string) => formatPrice(v, minor, prefix, suffix);

  if (prices.price_range) {
    return (
      <p className="font-bold text-gray-900 text-sm">
        {fmt(prices.price_range.min_amount)}
        <span className="text-gray-400 font-normal mx-1">–</span>
        {fmt(prices.price_range.max_amount)}
      </p>
    );
  }

  const isOnSale = prices.sale_price && prices.sale_price !== prices.regular_price && prices.sale_price !== '0';

  if (isOnSale) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-bold text-party-pink text-sm">{fmt(prices.sale_price)}</span>
        <span className="text-gray-400 line-through text-xs">{fmt(prices.regular_price)}</span>
      </div>
    );
  }

  return <p className="font-bold text-gray-900 text-sm">{fmt(prices.price)}</p>;
}

function AddToCartButton({ product, onAdded }: { product: WCProduct; onAdded?: () => void }) {
  const [adding, setAdding] = useState(false);
  const addItem = useCartStore(s => s.addItem);

  if (!product.is_in_stock) {
    return (
      <button disabled className="w-full py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-400 cursor-not-allowed">
        Out of Stock
      </button>
    );
  }

  if (needsNativeCheckout(product)) {
    return (
      <a
        href={product.permalink}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-2 rounded-full text-xs font-bold bg-party-blue text-white text-center block hover:bg-party-blue-dark transition-colors"
      >
        View Options
      </a>
    );
  }

  if (product.type === 'variable') {
    return (
      <Link
        to={`/product/${product.slug}`}
        className="w-full py-2 rounded-full text-xs font-bold bg-party-blue text-white text-center block hover:bg-party-blue-dark transition-colors"
      >
        Select Options
      </Link>
    );
  }

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding) return;
    setAdding(true);
    try {
      await addItem(product.id, 1);
      onAdded?.();
    } catch {
      // Error handled in store
    } finally {
      setAdding(false);
    }
  };

  return (
    <button
      onClick={handleAdd}
      disabled={adding}
      className={cn(
        'w-full py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5',
        adding
          ? 'bg-gray-200 text-gray-400 cursor-wait'
          : 'bg-party-pink text-white hover:bg-party-pink-dark active:scale-95',
      )}
    >
      {adding ? (
        <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
      ) : (
        <ShoppingCart className="h-3 w-3" />
      )}
      {adding ? 'Adding…' : 'Add to Cart'}
    </button>
  );
}

export default function ProductCard({ product, showCategory = false, priority = false, className }: ProductCardProps) {
  const [imageIdx, setImageIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const wishlistStore = useWishlistStore();
  const isWishlisted = wishlistStore.isWishlisted(product.id);

  const images = product.images;
  const displayImage = images[hovered && images.length > 1 ? 1 : imageIdx] ?? images[0];
  const isOnSale = product.on_sale && product.prices.sale_price && product.prices.sale_price !== product.prices.regular_price;
  const categoryName = product.categories[0]?.name;

  return (
    <div
      className={cn('group card relative flex flex-col', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Wishlist button */}
      <button
        onClick={(e) => { e.preventDefault(); wishlistStore.toggle(product); }}
        className={cn(
          'absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center',
          'bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200',
          'hover:scale-110 hover:bg-white',
          isWishlisted ? 'text-party-pink' : 'text-gray-400 hover:text-party-pink',
        )}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart className={cn('h-3.5 w-3.5', isWishlisted && 'fill-current')} />
      </button>

      {/* Sale badge */}
      {isOnSale && (
        <div className="absolute top-2.5 left-2.5 z-10">
          <Badge variant="sale">Sale</Badge>
        </div>
      )}

      {/* Product image */}
      <Link to={`/product/${product.slug}`} className="block overflow-hidden aspect-square bg-gray-50 relative">
        {displayImage ? (
          <img
            src={displayImage.src}
            alt={displayImage.alt || product.name}
            loading={priority ? 'eager' : 'lazy'}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <ShoppingCart className="h-16 w-16" />
          </div>
        )}
        {/* Quick view overlay */}
        <div className={cn(
          'absolute inset-0 bg-black/20 flex items-center justify-center',
          'opacity-0 group-hover:opacity-100 transition-opacity duration-200',
        )}>
          <span className="bg-white text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow">
            <Eye className="h-3 w-3" />
            Quick View
          </span>
        </div>
      </Link>

      {/* Thumbnail strip for multiple images */}
      {images.length > 1 && (
        <div className="flex gap-1 px-2 pt-1.5">
          {images.slice(0, 4).map((img, i) => (
            <button
              key={img.id}
              onClick={() => setImageIdx(i)}
              className={cn(
                'w-7 h-7 rounded overflow-hidden border-2 transition-colors flex-shrink-0',
                imageIdx === i ? 'border-party-pink' : 'border-transparent',
              )}
            >
              <img src={img.src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Product info */}
      <div className="flex flex-col flex-1 p-3 pt-2">
        {showCategory && categoryName && (
          <p className="text-xs text-party-pink font-semibold uppercase tracking-wide mb-0.5">
            {categoryName}
          </p>
        )}

        <Link to={`/product/${product.slug}`} className="group/title">
          <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-1.5 group-hover/title:text-party-pink transition-colors">
            {product.name}
          </h3>
        </Link>

        {(parseFloat(product.average_rating) > 0 || product.review_count > 0) && (
          <div className="mb-1.5">
            <StarRating rating={product.average_rating} count={product.review_count} />
          </div>
        )}

        <div className="mb-2.5 flex-1">
          <PriceDisplay product={product} />
        </div>

        <AddToCartButton product={product} />
      </div>
    </div>
  );
}

import { cn } from '../../lib/utils';
import type { WCProduct } from '../../lib/types';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from '../ui/LoadingSpinner';
import EmptyState from '../ui/EmptyState';
import { ShoppingBag } from 'lucide-react';

interface ProductGridProps {
  products: WCProduct[];
  isLoading?: boolean;
  showCategory?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  columns?: 2 | 3 | 4;
  className?: string;
}

export default function ProductGrid({
  products,
  isLoading = false,
  showCategory = false,
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your search or browse our categories.',
  columns = 4,
  className,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductGridSkeleton count={columns === 2 ? 4 : columns === 3 ? 6 : 8} />;
  }

  if (!products.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-10 w-10" />}
        title={emptyTitle}
        description={emptyDescription}
        cta={{ label: 'Browse All Products', href: '/shop' }}
      />
    );
  }

  const gridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  }[columns];

  return (
    <div className={cn('grid gap-4 md:gap-5', gridClass, className)}>
      {products.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          showCategory={showCategory}
          priority={i < 4}
        />
      ))}
    </div>
  );
}

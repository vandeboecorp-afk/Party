import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { WCProduct } from '../../lib/types';
import ProductGrid from '../product/ProductGrid';

interface FeaturedProductsProps {
  title: string;
  subtitle?: string;
  products: WCProduct[];
  isLoading?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
  columns?: 2 | 3 | 4;
}

export default function FeaturedProducts({
  title,
  subtitle,
  products,
  isLoading = false,
  viewAllHref = '/shop',
  viewAllLabel = 'View All',
  columns = 4,
}: FeaturedProductsProps) {
  return (
    <section className="py-12 md:py-14">
      <div className="container-xl">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          <Link
            to={viewAllHref}
            className="flex-shrink-0 flex items-center gap-1.5 text-sm font-bold text-party-pink hover:text-party-pink-dark transition-colors whitespace-nowrap"
          >
            {viewAllLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ProductGrid
          products={products}
          isLoading={isLoading}
          columns={columns}
          showCategory
          emptyTitle="Check back soon!"
          emptyDescription="New products are added regularly."
        />
      </div>
    </section>
  );
}

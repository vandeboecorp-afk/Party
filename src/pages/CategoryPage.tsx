import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCategoryBySlug } from '../hooks/useCategories';
import { useProductsByCategory } from '../hooks/useProducts';
import ProductGrid from '../components/product/ProductGrid';
import ProductFilters, { type FilterState, DEFAULT_FILTERS, SortSelect } from '../components/product/ProductFilters';
import { PageLoadingSpinner } from '../components/ui/LoadingSpinner';
import type { ProductSearchParams } from '../lib/types';

const PER_PAGE = 20;

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const { data: category, isLoading: categoryLoading } = useCategoryBySlug(slug);

  const queryParams: ProductSearchParams = {
    per_page: PER_PAGE,
    page,
    orderby: filters.orderby as ProductSearchParams['orderby'],
    order: filters.order as ProductSearchParams['order'],
    ...(filters.min_price && { min_price: String(parseFloat(filters.min_price) * 100) }),
    ...(filters.max_price && { max_price: String(parseFloat(filters.max_price) * 100) }),
    ...(filters.on_sale && { on_sale: true }),
    ...(filters.stock_status && { stock_status: filters.stock_status as ProductSearchParams['stock_status'] }),
  };

  const { data, isLoading: productsLoading } = useProductsByCategory(
    category?.id ?? slug,
    queryParams,
    !!slug,
  );

  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  if (categoryLoading) return <div className="pt-[104px]"><PageLoadingSpinner /></div>;

  const categoryName = category?.name ?? slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) ?? 'Category';
  const description = category?.description ?? '';

  return (
    <div className="pt-[104px]">
      {/* Category header */}
      <div
        className="relative bg-gradient-to-r from-party-pink to-party-purple py-10 text-white overflow-hidden"
      >
        {category?.image && (
          <img
            src={category.image.src}
            alt={category.image.alt || categoryName}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div className="relative container-xl">
          <nav className="flex items-center gap-2 text-sm text-white/70 mb-3" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-white transition-colors">Shop</Link>
            <span>/</span>
            <span className="text-white font-medium">{categoryName}</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-black font-display">{categoryName}</h1>
          {description && (
            <p
              className="mt-2 text-white/80 max-w-xl text-sm"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
          {total > 0 && (
            <p className="mt-1 text-white/70 text-sm">{total} products</p>
          )}
        </div>
      </div>

      <div className="container-xl py-8">
        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24">
              <h2 className="font-bold text-gray-900 mb-4">Sort & Filter</h2>
              <ProductFilters
                filters={filters}
                onChange={f => { setFilters(f); setPage(1); }}
                totalResults={total}
              />
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            {/* Mobile filters */}
            <div className="flex items-center justify-between mb-5 lg:hidden">
              <ProductFilters
                filters={filters}
                onChange={f => { setFilters(f); setPage(1); }}
                totalResults={total}
              />
              <SortSelect
                value={filters.orderby}
                orderValue={filters.order}
                onChange={(orderby, order) => { setFilters(f => ({ ...f, orderby, order })); setPage(1); }}
              />
            </div>

            {/* Desktop sort bar */}
            <div className="hidden lg:flex items-center justify-between mb-5">
              <p className="text-sm text-gray-500">
                {total > 0
                  ? `Showing ${Math.min((page - 1) * PER_PAGE + 1, total)}–${Math.min(page * PER_PAGE, total)} of ${total}`
                  : ''}
              </p>
              <SortSelect
                value={filters.orderby}
                orderValue={filters.order}
                onChange={(orderby, order) => { setFilters(f => ({ ...f, orderby, order })); setPage(1); }}
              />
            </div>

            <ProductGrid
              products={products}
              isLoading={productsLoading}
              emptyTitle={`No products in ${categoryName} yet`}
              emptyDescription="Browse all our products or check back soon!"
            />

            {/* Pagination */}
            {totalPages > 1 && !productsLoading && (
              <div className="flex justify-center gap-2 mt-10">
                <button
                  onClick={() => { setPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0 }); }}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold disabled:opacity-40 hover:border-party-pink hover:text-party-pink transition-colors"
                >
                  ← Prev
                </button>
                <span className="px-4 py-2 text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button
                  onClick={() => { setPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0 }); }}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold disabled:opacity-40 hover:border-party-pink hover:text-party-pink transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

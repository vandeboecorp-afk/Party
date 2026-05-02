import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import ProductGrid from '../components/product/ProductGrid';
import ProductFilters, { type FilterState, DEFAULT_FILTERS, SortSelect } from '../components/product/ProductFilters';
import type { ProductSearchParams } from '../lib/types';

const PER_PAGE = 20;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') ?? '',
    orderby: searchParams.get('orderby') ?? DEFAULT_FILTERS.orderby,
  });

  const searchQuery = searchParams.get('search') ?? '';

  // Sync URL → filter
  useEffect(() => {
    const newFilters: FilterState = {
      ...DEFAULT_FILTERS,
      category: searchParams.get('category') ?? '',
      orderby: searchParams.get('orderby') ?? DEFAULT_FILTERS.orderby,
    };
    setFilters(newFilters);
    setPage(1);
  }, [searchParams]);

  const queryParams: ProductSearchParams = {
    per_page: PER_PAGE,
    page,
    orderby: filters.orderby as ProductSearchParams['orderby'],
    order: filters.order as ProductSearchParams['order'],
    ...(filters.category && { category: filters.category }),
    ...(filters.min_price && { min_price: String(parseFloat(filters.min_price) * 100) }),
    ...(filters.max_price && { max_price: String(parseFloat(filters.max_price) * 100) }),
    ...(filters.on_sale && { on_sale: true }),
    ...(filters.stock_status && { stock_status: filters.stock_status as ProductSearchParams['stock_status'] }),
    ...(searchQuery && { search: searchQuery }),
  };

  const { data, isLoading } = useProducts(queryParams);
  const { data: categories = [] } = useCategories({ parent: 0, hide_empty: true });

  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (newFilters.category) params.set('category', newFilters.category);
    else params.delete('category');
    setSearchParams(params);
  };

  return (
    <div className="pt-[104px]">
      {/* Page header */}
      <div className="bg-gray-50 border-b border-gray-200 py-8">
        <div className="container-xl">
          <h1 className="text-3xl font-black text-gray-900 font-display">
            {searchQuery ? `Search: "${searchQuery}"` : 'All Products'}
          </h1>
          {total > 0 && (
            <p className="text-gray-500 mt-1 text-sm">{total} products found</p>
          )}
        </div>
      </div>

      <div className="container-xl py-8">
        <div className="flex gap-8">
          {/* Sidebar filters (desktop) */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24">
              <h2 className="font-bold text-gray-900 mb-4">Filter & Sort</h2>
              <ProductFilters
                filters={filters}
                onChange={handleFilterChange}
                categories={categories}
                totalResults={total}
              />
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Mobile filters + sort bar */}
            <div className="flex items-center justify-between gap-3 mb-5 lg:hidden">
              <ProductFilters
                filters={filters}
                onChange={handleFilterChange}
                categories={categories}
                totalResults={total}
              />
              <SortSelect
                value={filters.orderby}
                orderValue={filters.order}
                onChange={(orderby, order) => handleFilterChange({ ...filters, orderby, order })}
              />
            </div>

            {/* Desktop sort bar */}
            <div className="hidden lg:flex items-center justify-between mb-5">
              <p className="text-sm text-gray-500">
                Showing {Math.min((page - 1) * PER_PAGE + 1, total)}–{Math.min(page * PER_PAGE, total)} of {total} products
              </p>
              <SortSelect
                value={filters.orderby}
                orderValue={filters.order}
                onChange={(orderby, order) => handleFilterChange({ ...filters, orderby, order })}
              />
            </div>

            <ProductGrid
              products={products}
              isLoading={isLoading}
              showCategory
              emptyTitle={searchQuery ? `No results for "${searchQuery}"` : 'No products found'}
              emptyDescription="Try adjusting your filters or browse our categories."
            />

            {/* Pagination */}
            {totalPages > 1 && !isLoading && (
              <div className="flex justify-center gap-2 mt-10">
                <button
                  onClick={() => { setPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0 }); }}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold disabled:opacity-40 hover:border-party-pink hover:text-party-pink transition-colors"
                >
                  ← Prev
                </button>
                {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => { setPage(pageNum); window.scrollTo({ top: 0 }); }}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        page === pageNum
                          ? 'bg-party-pink text-white'
                          : 'border border-gray-300 hover:border-party-pink hover:text-party-pink'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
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

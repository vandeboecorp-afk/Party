import { useState } from 'react';
import { ChevronDown, ChevronUp, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { WCProductCategory } from '../../lib/types';

export interface FilterState {
  orderby: string;
  order: string;
  min_price: string;
  max_price: string;
  on_sale: boolean;
  stock_status: string;
  category: string;
}

export const DEFAULT_FILTERS: FilterState = {
  orderby: 'menu_order',
  order: 'asc',
  min_price: '',
  max_price: '',
  on_sale: false,
  stock_status: '',
  category: '',
};

interface SortOption { label: string; value: string; order: string; }

const SORT_OPTIONS: SortOption[] = [
  { label: 'Featured', value: 'menu_order', order: 'asc' },
  { label: 'Newest', value: 'date', order: 'desc' },
  { label: 'Price: Low to High', value: 'price', order: 'asc' },
  { label: 'Price: High to Low', value: 'price', order: 'desc' },
  { label: 'Best Rating', value: 'rating', order: 'desc' },
  { label: 'Popularity', value: 'popularity', order: 'desc' },
];

interface ProductFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  categories?: WCProductCategory[];
  totalResults?: number;
}

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200 py-4 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left font-semibold text-gray-800 text-sm"
      >
        {title}
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function SortSelect({ value, orderValue, onChange }: { value: string; orderValue: string; onChange: (orderby: string, order: string) => void }) {
  const currentOption = SORT_OPTIONS.find(o => o.value === value && o.order === orderValue) ?? SORT_OPTIONS[0];
  return (
    <select
      value={`${currentOption.value}:${currentOption.order}`}
      onChange={e => {
        const [orderby, order] = e.target.value.split(':');
        onChange(orderby, order);
      }}
      className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-party-pink bg-white"
    >
      {SORT_OPTIONS.map(opt => (
        <option key={`${opt.value}:${opt.order}`} value={`${opt.value}:${opt.order}`}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export default function ProductFilters({ filters, onChange, categories = [], totalResults }: ProductFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const update = (partial: Partial<FilterState>) => onChange({ ...filters, ...partial });

  const hasActiveFilters = filters.on_sale || filters.min_price || filters.max_price || filters.stock_status || filters.category;

  const FilterPanel = () => (
    <div>
      {/* Sort */}
      <FilterSection title="Sort By">
        <div className="space-y-1.5">
          {SORT_OPTIONS.map(opt => (
            <label key={`${opt.value}:${opt.order}`} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="sort"
                checked={filters.orderby === opt.value && filters.order === opt.order}
                onChange={() => update({ orderby: opt.value, order: opt.order })}
                className="accent-party-pink"
              />
              <span className="text-sm text-gray-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Categories */}
      {categories.length > 0 && (
        <FilterSection title="Category">
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={!filters.category}
                onChange={() => update({ category: '' })}
                className="accent-party-pink"
              />
              <span className="text-sm text-gray-700">All Categories</span>
            </label>
            {categories.map(cat => (
              <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === String(cat.id)}
                  onChange={() => update({ category: String(cat.id) })}
                  className="accent-party-pink"
                />
                <span className="text-sm text-gray-700">{cat.name}</span>
                {cat.count > 0 && <span className="text-xs text-gray-400">({cat.count})</span>}
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Price range */}
      <FilterSection title="Price Range">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">$</span>
            <input
              type="number"
              placeholder="Min"
              value={filters.min_price}
              onChange={e => update({ min_price: e.target.value })}
              className="w-full pl-6 pr-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-party-pink"
            />
          </div>
          <span className="text-gray-400 text-sm">–</span>
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">$</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.max_price}
              onChange={e => update({ max_price: e.target.value })}
              className="w-full pl-6 pr-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-party-pink"
            />
          </div>
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.on_sale}
              onChange={e => update({ on_sale: e.target.checked })}
              className="accent-party-pink"
            />
            <span className="text-sm text-gray-700">On Sale</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="stock"
              checked={filters.stock_status === 'instock'}
              onChange={() => update({ stock_status: 'instock' })}
              className="accent-party-pink"
            />
            <span className="text-sm text-gray-700">In Stock Only</span>
          </label>
        </div>
      </FilterSection>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="mt-2 flex items-center gap-1.5 text-sm text-party-pink font-semibold hover:text-party-pink-dark transition-colors"
        >
          <X className="h-3.5 w-3.5" />
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile filter toggle */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setMobileOpen(true)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 border border-gray-300 rounded-lg px-3 py-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <span className="min-w-[18px] h-[18px] bg-party-pink text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                !
              </span>
            )}
          </button>
          {totalResults !== undefined && (
            <p className="text-sm text-gray-500">{totalResults} results</p>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl flex flex-col animate-slide-in-right">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-bold text-gray-900">Filters</h2>
              <button onClick={() => setMobileOpen(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4">
              <FilterPanel />
            </div>
            <div className="p-4 border-t">
              <button
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                View {totalResults ?? ''} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <FilterPanel />
      </div>
    </>
  );
}

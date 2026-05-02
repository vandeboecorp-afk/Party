import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { getProducts, getFeaturedProducts, getProductsByCategory, searchProducts } from '../lib/woocommerce';
import { mockProducts } from '../lib/mockData';
import type { ProductSearchParams } from '../lib/types';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export function useProducts(params: ProductSearchParams = {}, enabled = true) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      if (USE_MOCK) {
        return { products: mockProducts, total: mockProducts.length, totalPages: 1 };
      }
      return getProducts(params);
    },
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useFeaturedProducts(perPage = 8) {
  return useQuery({
    queryKey: ['products', 'featured', perPage],
    queryFn: () => USE_MOCK
      ? Promise.resolve(mockProducts.slice(0, perPage))
      : getFeaturedProducts(perPage),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductsByCategory(
  categorySlugOrId: string | number | undefined,
  params: ProductSearchParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: ['products', 'category', categorySlugOrId, params],
    queryFn: async () => {
      if (USE_MOCK) {
        const filtered = mockProducts.filter(p =>
          p.categories.some(c =>
            c.slug === categorySlugOrId || c.id === categorySlugOrId,
          ),
        );
        return { products: filtered, total: filtered.length, totalPages: 1 };
      }
      return getProductsByCategory(categorySlugOrId!, params);
    },
    enabled: enabled && !!categorySlugOrId,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSearchProducts(query: string, params: ProductSearchParams = {}) {
  return useQuery({
    queryKey: ['products', 'search', query, params],
    queryFn: () => {
      if (USE_MOCK) {
        const lower = query.toLowerCase();
        return Promise.resolve(
          mockProducts.filter(p =>
            p.name.toLowerCase().includes(lower) ||
            p.description.toLowerCase().includes(lower),
          ),
        );
      }
      return searchProducts(query, params);
    },
    enabled: query.trim().length >= 2,
    staleTime: 2 * 60 * 1000,
  });
}

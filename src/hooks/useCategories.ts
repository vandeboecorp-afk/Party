import { useQuery } from '@tanstack/react-query';
import { getCategories, getCategoryBySlug } from '../lib/woocommerce';
import { mockCategories } from '../lib/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export function useCategories(params: {
  per_page?: number;
  parent?: number;
  hide_empty?: boolean;
} = {}) {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: () => USE_MOCK
      ? Promise.resolve(mockCategories)
      : getCategories(params),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCategoryBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ['category', slug],
    queryFn: () => {
      if (USE_MOCK) {
        return Promise.resolve(mockCategories.find(c => c.slug === slug) ?? null);
      }
      return getCategoryBySlug(slug!);
    },
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });
}

export function useTopLevelCategories() {
  return useQuery({
    queryKey: ['categories', 'top-level'],
    queryFn: () => USE_MOCK
      ? Promise.resolve(mockCategories.filter(c => c.parent === 0))
      : getCategories({ parent: 0, hide_empty: true }),
    staleTime: 15 * 60 * 1000,
  });
}

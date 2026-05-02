import { useQuery } from '@tanstack/react-query';
import { getProductBySlug, getProductById, getProducts } from '../lib/woocommerce';
import { mockProducts } from '../lib/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', 'slug', slug],
    queryFn: () => {
      if (USE_MOCK) {
        return Promise.resolve(mockProducts.find(p => p.slug === slug) ?? null);
      }
      return getProductBySlug(slug!);
    },
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductById(id: number | undefined) {
  return useQuery({
    queryKey: ['product', 'id', id],
    queryFn: () => {
      if (USE_MOCK) {
        return Promise.resolve(mockProducts.find(p => p.id === id) ?? null);
      }
      return getProductById(id!);
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useRelatedProducts(productId: number | undefined, categoryId: number | undefined, limit = 4) {
  return useQuery({
    queryKey: ['products', 'related', productId, categoryId],
    queryFn: async () => {
      if (USE_MOCK) {
        return mockProducts.filter(p => p.id !== productId).slice(0, limit);
      }
      if (!categoryId) return [];
      const { products } = await getProducts({
        category: categoryId,
        per_page: limit + 1,
      });
      return products.filter(p => p.id !== productId).slice(0, limit);
    },
    enabled: !!productId,
    staleTime: 10 * 60 * 1000,
  });
}

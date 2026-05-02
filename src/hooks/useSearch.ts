import { useState, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchProducts } from '../lib/woocommerce';
import { mockProducts } from '../lib/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export function useSearch() {
  const [query, setQuery] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(value), 350);
  }, []);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => {
      if (USE_MOCK) {
        const lower = debouncedQuery.toLowerCase();
        return Promise.resolve(
          mockProducts.filter(p =>
            p.name.toLowerCase().includes(lower) ||
            p.short_description.toLowerCase().includes(lower),
          ).slice(0, 10),
        );
      }
      return searchProducts(debouncedQuery, { per_page: 10 });
    },
    enabled: debouncedQuery.trim().length >= 2,
    staleTime: 60 * 1000,
  });

  const clear = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
  }, []);

  return { query, setQuery: handleQueryChange, results, isLoading, clear };
}

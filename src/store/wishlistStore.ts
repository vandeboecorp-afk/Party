import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WishlistItem, WCProduct } from '../lib/types';

interface WishlistState {
  items: WishlistItem[];
  addItem: (product: WCProduct) => void;
  removeItem: (id: number) => void;
  toggle: (product: WCProduct) => void;
  isWishlisted: (id: number) => boolean;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        if (get().isWishlisted(product.id)) return;
        const item: WishlistItem = {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.prices.price,
          image: product.images[0] ?? null,
          permalink: product.permalink,
          addedAt: Date.now(),
        };
        set(state => ({ items: [item, ...state.items] }));
      },

      removeItem: (id) => {
        set(state => ({ items: state.items.filter(i => i.id !== id) }));
      },

      toggle: (product) => {
        const { isWishlisted, addItem, removeItem } = get();
        if (isWishlisted(product.id)) {
          removeItem(product.id);
        } else {
          addItem(product);
        }
      },

      isWishlisted: (id) => get().items.some(i => i.id === id),

      clear: () => set({ items: [] }),
    }),
    {
      name: 'ppb-wishlist',
    },
  ),
);

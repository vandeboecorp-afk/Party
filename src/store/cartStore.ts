import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WCCart, WCCartItem } from '../lib/types';
import * as wc from '../lib/woocommerce';

interface CartState {
  cart: WCCart | null;
  isOpen: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addItem: (productId: number, quantity: number, variation?: Record<string, string>) => Promise<void>;
  updateItem: (key: string, quantity: number) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: (code: string) => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  clearError: () => void;

  // Computed helpers (not persisted)
  getItemCount: () => number;
  getSubtotal: () => string;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      isOpen: false,
      isLoading: false,
      isInitialized: false,
      error: null,

      initialize: async () => {
        if (get().isInitialized) return;
        set({ isLoading: true });
        try {
          const cart = await wc.getCart();
          set({ cart, isInitialized: true, isLoading: false });
        } catch {
          // Don't block app startup on cart failure
          set({ isInitialized: true, isLoading: false });
        }
      },

      refreshCart: async () => {
        set({ isLoading: true, error: null });
        try {
          const cart = await wc.getCart();
          set({ cart, isLoading: false });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to refresh cart.';
          set({ isLoading: false, error: message });
        }
      },

      addItem: async (productId, quantity, variation) => {
        set({ isLoading: true, error: null });
        // Optimistic: bump item count immediately for snappier badge update
        const prevCart = get().cart;
        set(state => ({
          cart: state.cart
            ? { ...state.cart, items_count: state.cart.items_count + quantity }
            : state.cart,
        }));
        try {
          const cart = await wc.addToCart(productId, quantity, variation);
          set({ cart, isLoading: false, isOpen: true });
        } catch (err) {
          // Roll back optimistic update
          set({ cart: prevCart, isLoading: false });
          const message = err instanceof Error ? err.message : 'Failed to add item to cart.';
          set({ error: message });
          throw err;
        }
      },

      updateItem: async (key, quantity) => {
        const prevCart = get().cart;
        // Optimistic update
        set(state => ({
          cart: state.cart
            ? {
                ...state.cart,
                items: state.cart.items.map(item =>
                  item.key === key ? { ...item, quantity } : item,
                ),
              }
            : state.cart,
        }));
        try {
          const cart = await wc.updateCartItem(key, quantity);
          set({ cart });
        } catch (err) {
          set({ cart: prevCart });
          const message = err instanceof Error ? err.message : 'Failed to update cart.';
          set({ error: message });
        }
      },

      removeItem: async (key) => {
        const prevCart = get().cart;
        // Optimistic remove
        set(state => ({
          cart: state.cart
            ? {
                ...state.cart,
                items: state.cart.items.filter(item => item.key !== key),
                items_count: Math.max(0, state.cart.items_count - 1),
              }
            : state.cart,
        }));
        try {
          const cart = await wc.removeCartItem(key);
          set({ cart });
        } catch (err) {
          set({ cart: prevCart });
          const message = err instanceof Error ? err.message : 'Failed to remove item.';
          set({ error: message });
        }
      },

      applyCoupon: async (code) => {
        set({ isLoading: true, error: null });
        try {
          const cart = await wc.applyCoupon(code);
          set({ cart, isLoading: false });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Invalid or expired coupon code.';
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      removeCoupon: async (code) => {
        set({ isLoading: true, error: null });
        try {
          const cart = await wc.removeCoupon(code);
          set({ cart, isLoading: false });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to remove coupon.';
          set({ isLoading: false, error: message });
        }
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set(s => ({ isOpen: !s.isOpen })),
      clearError: () => set({ error: null }),

      getItemCount: () => {
        const { cart } = get();
        if (!cart) return 0;
        return cart.items.reduce((sum: number, item: WCCartItem) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        const { cart } = get();
        return cart?.totals?.total_items ?? '0';
      },
    }),
    {
      name: 'ppb-cart',
      // Only persist the open/close state — always re-fetch cart from API
      partialize: (state) => ({ isOpen: state.isOpen }),
    },
  ),
);

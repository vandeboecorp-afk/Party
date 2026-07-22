import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  login as apiLogin,
  register as apiRegister,
  getCurrentUser,
  logout as apiLogout,
  type AuthUser,
} from '../api/auth';
import { getAccessToken } from '../api/client';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) => Promise<boolean>;
  logout: () => void;
  /** Re-hydrate the user from a persisted token on app start. */
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const user = await apiLogin(email, password);
          set({ user, isAuthenticated: true, loading: false });
          return true;
        } catch (err) {
          set({ loading: false, error: messageOf(err) });
          return false;
        }
      },

      register: async (payload) => {
        set({ loading: true, error: null });
        try {
          const user = await apiRegister(payload);
          set({ user, isAuthenticated: true, loading: false });
          return true;
        } catch (err) {
          set({ loading: false, error: messageOf(err) });
          return false;
        }
      },

      logout: () => {
        apiLogout();
        set({ user: null, isAuthenticated: false });
      },

      refreshUser: async () => {
        if (!getAccessToken()) {
          set({ user: null, isAuthenticated: false });
          return;
        }
        try {
          const user = await getCurrentUser();
          set({ user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'ppb-auth',
      // Only persist the user snapshot; tokens live in their own storage keys.
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
);

function messageOf(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as { message: unknown }).message);
  }
  return 'Something went wrong. Please try again.';
}

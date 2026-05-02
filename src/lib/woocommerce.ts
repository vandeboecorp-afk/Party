/**
 * WooCommerce Store API client.
 *
 * Uses the Store API (/wp-json/wc/store/v1) which is public (no OAuth) and
 * session-based via cart tokens. Never use the authenticated REST API
 * (/wp-json/wc/v3) from the browser — those secrets must stay server-side.
 *
 * IMPORTANT WordPress setup required for CORS:
 * Add to functions.php or a small plugin so the cart token headers are visible:
 *
 *   add_filter('rest_pre_serve_request', function($served, $result, $request) {
 *     header('Access-Control-Expose-Headers: Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages');
 *     return $served;
 *   }, 10, 3);
 */

import type {
  WCProduct,
  WCProductCategory,
  WCCart,
  ProductSearchParams,
} from './types';

const BASE_URL = import.meta.env.VITE_WC_BASE_URL || 'https://partyplanetbrandon.com';
const STORE_API = `${BASE_URL}/wp-json/wc/store/v1`;

const CART_TOKEN_KEY = 'ppb_cart_token';
const CART_NONCE_KEY = 'ppb_cart_nonce';

class WooCommerceError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'WooCommerceError';
    this.code = code;
    this.status = status;
  }
}

function getStoredToken(): string | null {
  try { return localStorage.getItem(CART_TOKEN_KEY); } catch { return null; }
}

function getStoredNonce(): string | null {
  try { return localStorage.getItem(CART_NONCE_KEY); } catch { return null; }
}

function saveCartSession(token: string, nonce: string): void {
  try {
    localStorage.setItem(CART_TOKEN_KEY, token);
    localStorage.setItem(CART_NONCE_KEY, nonce);
    // Also set cookie so WooCommerce native checkout recognises the session
    document.cookie = `woocommerce-cart-token=${token}; path=/; SameSite=Lax`;
  } catch {
    // localStorage unavailable (private browsing) — continue without persistence
  }
}

function buildHeaders(includeNonce = false): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getStoredToken();
  const nonce = getStoredNonce();
  if (token) headers['Cart-Token'] = token;
  if (includeNonce && nonce) headers['Nonce'] = nonce;
  return headers;
}

function extractCartHeaders(response: Response): void {
  const token = response.headers.get('Cart-Token') || response.headers.get('cart-token');
  const nonce = response.headers.get('Nonce') || response.headers.get('nonce') ||
    response.headers.get('X-WC-Store-API-Nonce');
  if (token && nonce) saveCartSession(token, nonce);
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  isMutation = false,
): Promise<{ data: T; headers: Headers }> {
  const url = `${STORE_API}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...buildHeaders(isMutation),
      ...(options.headers as Record<string, string> | undefined),
    },
    credentials: 'include', // critical: sends WooCommerce session cookies
  });

  // Extract and persist cart session tokens from every response
  extractCartHeaders(response);

  if (!response.ok) {
    // On nonce expiry (403), the caller should refresh via getCart() and retry
    let errorBody: { code?: string; message?: string; data?: { status?: number } } = {};
    try { errorBody = await response.json(); } catch { /* ignore parse error */ }
    throw new WooCommerceError(
      errorBody.code || 'unknown_error',
      errorBody.message || `Request failed: ${response.status}`,
      errorBody.data?.status || response.status,
    );
  }

  const data = await response.json() as T;
  return { data, headers: response.headers };
}

async function mutate<T>(path: string, method: string, body?: unknown): Promise<T> {
  try {
    const { data } = await request<T>(path, {
      method,
      body: body ? JSON.stringify(body) : undefined,
    }, true);
    return data;
  } catch (err) {
    if (err instanceof WooCommerceError && err.status === 403) {
      // Nonce expired — refresh cart to get new nonce, then retry once
      await getCart();
      const { data } = await request<T>(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      }, true);
      return data;
    }
    throw err;
  }
}

// ─── Products ────────────────────────────────────────────────────────────────

export async function getProducts(
  params: ProductSearchParams = {},
): Promise<{ products: WCProduct[]; total: number; totalPages: number }> {
  const queryString = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, String(v)]),
  ).toString();

  const { data, headers } = await request<WCProduct[]>(
    `/products${queryString ? `?${queryString}` : ''}`,
  );

  return {
    products: data,
    total: parseInt(headers.get('X-WP-Total') || '0', 10),
    totalPages: parseInt(headers.get('X-WP-TotalPages') || '1', 10),
  };
}

export async function getProductById(id: number): Promise<WCProduct> {
  const { data } = await request<WCProduct>(`/products/${id}`);
  return data;
}

export async function getProductBySlug(slug: string): Promise<WCProduct | null> {
  const { products } = await getProducts({ slug, per_page: 1 });
  return products[0] ?? null;
}

export async function getFeaturedProducts(perPage = 8): Promise<WCProduct[]> {
  const { products } = await getProducts({ featured: true, per_page: perPage });
  return products;
}

export async function getProductsByCategory(
  categorySlugOrId: string | number,
  params: ProductSearchParams = {},
): Promise<{ products: WCProduct[]; total: number; totalPages: number }> {
  return getProducts({ category: categorySlugOrId, ...params });
}

export async function searchProducts(
  query: string,
  params: ProductSearchParams = {},
): Promise<WCProduct[]> {
  const { products } = await getProducts({ search: query, ...params });
  return products;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function getCategories(params: {
  per_page?: number;
  parent?: number;
  hide_empty?: boolean;
  orderby?: string;
  order?: string;
} = {}): Promise<WCProductCategory[]> {
  const queryString = new URLSearchParams(
    Object.entries({ hide_empty: 'true', per_page: '100', ...params })
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  const { data } = await request<WCProductCategory[]>(`/products/categories?${queryString}`);
  return data;
}

export async function getCategoryBySlug(slug: string): Promise<WCProductCategory | null> {
  const categories = await getCategories({ hide_empty: false });
  return categories.find(c => c.slug === slug) ?? null;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export async function getCart(): Promise<WCCart> {
  const { data } = await request<WCCart>('/cart');
  return data;
}

export async function addToCart(
  productId: number,
  quantity: number,
  variation?: Record<string, string>,
): Promise<WCCart> {
  const body: Record<string, unknown> = { id: productId, quantity };
  if (variation && Object.keys(variation).length > 0) {
    body.variation = Object.entries(variation).map(([attribute, value]) => ({
      attribute,
      value,
    }));
  }
  return mutate<WCCart>('/cart/add-item', 'POST', body);
}

export async function updateCartItem(key: string, quantity: number): Promise<WCCart> {
  return mutate<WCCart>(`/cart/items/${key}`, 'POST', { quantity });
}

export async function removeCartItem(key: string): Promise<WCCart> {
  return mutate<WCCart>(`/cart/items/${key}`, 'DELETE');
}

export async function applyCoupon(code: string): Promise<WCCart> {
  return mutate<WCCart>('/cart/coupons', 'POST', { code });
}

export async function removeCoupon(code: string): Promise<WCCart> {
  return mutate<WCCart>(`/cart/coupons/${encodeURIComponent(code)}`, 'DELETE');
}

// ─── Checkout ─────────────────────────────────────────────────────────────────

/**
 * Redirects the browser to the native WooCommerce checkout page.
 * Appends cart-token so WooCommerce can match the session even when cookies
 * don't transfer (e.g., different origins).
 */
export function goToCheckout(): void {
  const token = getStoredToken();
  const checkoutUrl = import.meta.env.VITE_WC_CHECKOUT_URL ||
    `${BASE_URL}/checkout`;
  window.location.href = token
    ? `${checkoutUrl}?cart-token=${token}`
    : checkoutUrl;
}

export { WooCommerceError, STORE_API, BASE_URL };

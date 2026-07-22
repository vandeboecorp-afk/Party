import axios, { type AxiosInstance, AxiosError } from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { cache } from './cache';
import { ApiError } from '../utils/ApiError';
import type {
  WooProduct,
  WooCategory,
  WooOrder,
  WooLineItem,
  ProductQuery,
} from '../types';

/**
 * WooCommerce REST API v3 wrapper.
 *
 * - Basic Auth with consumer key/secret (server-side only).
 * - Automatic retry with exponential backoff on 429/5xx/network errors.
 * - Read-through Redis caching for products and categories.
 */

const MAX_RETRIES = 3;
const RETRY_BASE_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class WooCommerceService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${env.woocommerce.url}/wp-json/wc/v3`,
      auth: { username: env.woocommerce.key, password: env.woocommerce.secret },
      timeout: 15_000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private ensureConfigured(): void {
    if (!env.woocommerce.url || !env.woocommerce.key || !env.woocommerce.secret) {
      throw ApiError.serviceUnavailable('WooCommerce API is not configured on the server.');
    }
  }

  /** Core request with retry/backoff. Returns data and response headers. */
  private async requestWithRetry<T>(
    method: 'get' | 'post' | 'put' | 'delete',
    path: string,
    options: { params?: Record<string, unknown>; data?: unknown } = {},
  ): Promise<{ data: T; headers: Record<string, string> }> {
    this.ensureConfigured();
    let attempt = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        const res = await this.client.request<T>({
          method,
          url: path,
          params: options.params,
          data: options.data,
        });
        return { data: res.data, headers: res.headers as Record<string, string> };
      } catch (err) {
        const axErr = err as AxiosError<{ code?: string; message?: string }>;
        const status = axErr.response?.status;
        const retriable = !status || status === 429 || status >= 500;

        if (retriable && attempt < MAX_RETRIES) {
          const delay = RETRY_BASE_MS * 2 ** attempt;
          attempt += 1;
          logger.warn(`WooCommerce ${method.toUpperCase()} ${path} failed (status=${status ?? 'network'}), retry ${attempt}/${MAX_RETRIES} in ${delay}ms`);
          await sleep(delay);
          continue;
        }

        if (status) {
          throw new ApiError(
            status,
            axErr.response?.data?.message ?? `WooCommerce request failed (${status})`,
            axErr.response?.data?.code ?? 'woocommerce_error',
          );
        }
        throw ApiError.serviceUnavailable('Unable to reach WooCommerce.');
      }
    }
  }

  // ─── Products ───────────────────────────────────────────────────────────────

  private buildProductParams(query: ProductQuery): Record<string, unknown> {
    const params: Record<string, unknown> = {
      page: query.page ?? 1,
      per_page: Math.min(query.limit ?? 20, 100),
      status: 'publish',
    };
    if (query.category) params.category = query.category;
    if (query.search) params.search = query.search;
    if (query.minPrice !== undefined) params.min_price = query.minPrice;
    if (query.maxPrice !== undefined) params.max_price = query.maxPrice;
    if (query.featured !== undefined) params.featured = query.featured;
    if (query.onSale !== undefined) params.on_sale = query.onSale;
    if (query.orderby) params.orderby = query.orderby;
    if (query.order) params.order = query.order;
    return params;
  }

  async getProducts(
    query: ProductQuery,
  ): Promise<{ products: WooProduct[]; total: number; totalPages: number }> {
    const params = this.buildProductParams(query);
    const cacheKey = `products:${JSON.stringify(params)}`;

    return cache.remember(cacheKey, env.cacheTtlSeconds, async () => {
      const { data, headers } = await this.requestWithRetry<WooProduct[]>('get', '/products', { params });
      return {
        products: data,
        total: parseInt(headers['x-wp-total'] ?? '0', 10),
        totalPages: parseInt(headers['x-wp-totalpages'] ?? '1', 10),
      };
    });
  }

  async getProduct(id: number): Promise<WooProduct> {
    return cache.remember(`product:${id}`, env.cacheTtlSeconds, async () => {
      const { data } = await this.requestWithRetry<WooProduct>('get', `/products/${id}`);
      return data;
    });
  }

  async searchProducts(term: string, limit = 20): Promise<WooProduct[]> {
    const { products } = await this.getProducts({ search: term, limit });
    return products;
  }

  // ─── Categories ───────────────────────────────────────────────────────────────

  async getCategories(): Promise<WooCategory[]> {
    return cache.remember('categories:all', env.cacheTtlSeconds * 4, async () => {
      const { data } = await this.requestWithRetry<WooCategory[]>('get', '/products/categories', {
        params: { per_page: 100, hide_empty: true, orderby: 'name', order: 'asc' },
      });
      return data;
    });
  }

  // ─── Orders ───────────────────────────────────────────────────────────────────

  async createOrder(payload: {
    lineItems: WooLineItem[];
    billing?: Record<string, unknown>;
    shipping?: Record<string, unknown>;
    customerId?: number;
    paymentMethod?: string;
    paymentMethodTitle?: string;
    setPaid?: boolean;
    transactionId?: string;
  }): Promise<WooOrder> {
    const body: Record<string, unknown> = {
      payment_method: payload.paymentMethod ?? 'stripe',
      payment_method_title: payload.paymentMethodTitle ?? 'Credit Card (Stripe)',
      set_paid: payload.setPaid ?? false,
      line_items: payload.lineItems.map((li) => ({
        product_id: li.product_id,
        variation_id: li.variation_id,
        quantity: li.quantity,
      })),
    };
    if (payload.billing) body.billing = payload.billing;
    if (payload.shipping) body.shipping = payload.shipping;
    if (payload.customerId) body.customer_id = payload.customerId;
    if (payload.transactionId) body.transaction_id = payload.transactionId;

    const { data } = await this.requestWithRetry<WooOrder>('post', '/orders', { data: body });
    return data;
  }

  async getOrder(id: number): Promise<WooOrder> {
    const { data } = await this.requestWithRetry<WooOrder>('get', `/orders/${id}`);
    return data;
  }

  async getCustomerOrders(customerId: number): Promise<WooOrder[]> {
    const { data } = await this.requestWithRetry<WooOrder[]>('get', '/orders', {
      params: { customer: customerId, per_page: 50, orderby: 'date', order: 'desc' },
    });
    return data;
  }

  async updateOrderStatus(id: number, status: string): Promise<WooOrder> {
    const { data } = await this.requestWithRetry<WooOrder>('put', `/orders/${id}`, {
      data: { status },
    });
    return data;
  }

  async markOrderPaid(id: number, transactionId: string): Promise<WooOrder> {
    const { data } = await this.requestWithRetry<WooOrder>('put', `/orders/${id}`, {
      data: { set_paid: true, transaction_id: transactionId, status: 'processing' },
    });
    return data;
  }

  // ─── Customers ──────────────────────────────────────────────────────────────

  async findCustomerByEmail(email: string): Promise<{ id: number; email: string } | null> {
    const { data } = await this.requestWithRetry<Array<{ id: number; email: string }>>(
      'get',
      '/customers',
      { params: { email, per_page: 1 } },
    );
    return data[0] ?? null;
  }

  async createCustomer(payload: {
    email: string;
    firstName?: string;
    lastName?: string;
  }): Promise<{ id: number; email: string }> {
    const { data } = await this.requestWithRetry<{ id: number; email: string }>(
      'post',
      '/customers',
      {
        data: {
          email: payload.email,
          first_name: payload.firstName,
          last_name: payload.lastName,
        },
      },
    );
    return data;
  }
}

export const woocommerce = new WooCommerceService();

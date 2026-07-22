import type { Request } from 'express';

// ─── Auth ───────────────────────────────────────────────────────────────────

export type UserRole = 'customer' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  wooCustomerId?: number;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  type: 'access' | 'refresh';
}

/** Express request with the authenticated user attached by auth middleware. */
export interface AuthedRequest extends Request {
  user?: AuthUser;
}

// ─── WooCommerce (v3 REST API — server-side shapes we actually use) ───────────

export interface WooImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  status: string;
  description: string;
  short_description: string;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  purchasable: boolean;
  stock_status: 'instock' | 'outofstock' | 'onbackorder';
  stock_quantity: number | null;
  manage_stock: boolean;
  categories: Array<{ id: number; name: string; slug: string }>;
  images: WooImage[];
  average_rating: string;
  rating_count: number;
  featured: boolean;
}

export interface WooCategory {
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  count: number;
  image: WooImage | null;
}

export interface WooLineItem {
  product_id: number;
  variation_id?: number;
  quantity: number;
}

export interface WooOrder {
  id: number;
  status: string;
  currency: string;
  total: string;
  date_created: string;
  customer_id: number;
  billing: Record<string, unknown>;
  shipping: Record<string, unknown>;
  line_items: unknown[];
  payment_method?: string;
  payment_method_title?: string;
}

// ─── Cart (server-managed session cart) ───────────────────────────────────────

export interface CartLine {
  itemId: string;
  productId: number;
  variationId?: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  sku?: string;
}

export interface Cart {
  id: string;
  lines: CartLine[];
  subtotal: number;
  itemCount: number;
  updatedAt: number;
}

// ─── Product query params ─────────────────────────────────────────────────────

export interface ProductQuery {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  orderby?: string;
  order?: 'asc' | 'desc';
  featured?: boolean;
  onSale?: boolean;
}

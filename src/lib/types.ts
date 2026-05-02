// WooCommerce Store API types

export interface WCImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WCPrices {
  price: string;
  regular_price: string;
  sale_price: string;
  price_range: { min_amount: string; max_amount: string } | null;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface WCProductCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent: number;
  count: number;
  image: WCImage | null;
  link?: string;
}

export interface WCVariationAttribute {
  attribute: string;
  value: string;
}

export interface WCAttributeTerm {
  id: number;
  name: string;
  slug: string;
}

export interface WCProductAttribute {
  id: number;
  name: string;
  taxonomy: string;
  has_variations: boolean;
  terms: WCAttributeTerm[];
}

export type WCProductType = 'simple' | 'variable' | 'grouped' | 'external' | 'composite' | 'bundle' | 'woosb';

export interface WCProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: WCProductType;
  description: string;
  short_description: string;
  sku: string;
  prices: WCPrices;
  on_sale: boolean;
  purchasable: boolean;
  is_in_stock: boolean;
  is_on_backorder: boolean;
  has_options: boolean;
  virtual: boolean;
  downloadable: boolean;
  categories: WCProductCategory[];
  images: WCImage[];
  variations: WCVariationSummary[];
  attributes: WCProductAttribute[];
  average_rating: string;
  review_count: number;
  add_to_cart: {
    text: string;
    description: string;
    url: string;
    minimum: number;
    maximum: number;
    multiple_of: number;
  };
}

export interface WCVariationSummary {
  id: number;
  attributes: WCVariationAttribute[];
}

export interface WCCartItem {
  key: string;
  id: number;
  quantity: number;
  quantity_limits: {
    minimum: number;
    maximum: number;
    multiple_of: number;
    editable: boolean;
  };
  name: string;
  short_description: string;
  description: string;
  sku: string;
  low_stock_remaining: number | null;
  backorders_allowed: boolean;
  show_backorder_badge: boolean;
  sold_individually: boolean;
  images: WCImage[];
  variation: WCVariationAttribute[];
  item_data: Array<{ name: string; value: string; display: string }>;
  prices: WCPrices;
  totals: {
    line_subtotal: string;
    line_subtotal_tax: string;
    line_total: string;
    line_total_tax: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
    currency_decimal_separator: string;
    currency_thousand_separator: string;
    currency_prefix: string;
    currency_suffix: string;
  };
  permalink: string;
  type?: string;
}

export interface WCCartTotals {
  total_items: string;
  total_items_tax: string;
  total_fees: string;
  total_fees_tax: string;
  total_discount: string;
  total_discount_tax: string;
  total_shipping: string;
  total_shipping_tax: string;
  total_price: string;
  total_tax: string;
  tax_lines: Array<{ name: string; price: string; rate: string }>;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface WCCart {
  coupons: Array<{ code: string; discount_type: string; totals: any }>;
  shipping_rates: any[];
  shipping_address: any;
  billing_address: any;
  items: WCCartItem[];
  items_count: number;
  items_weight: number;
  cross_sells: WCProduct[];
  needs_payment: boolean;
  needs_shipping: boolean;
  has_calculated_shipping: boolean;
  fees: any[];
  totals: WCCartTotals;
  errors: Array<{ code: string; message: string }>;
  payment_requirements: string[];
}

export interface WPPage {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  featured_media: number;
  link: string;
  modified: string;
}

export interface ProductSearchParams {
  search?: string;
  category?: number | string;
  per_page?: number;
  page?: number;
  orderby?: 'menu_order' | 'popularity' | 'rating' | 'date' | 'price' | 'price-desc';
  order?: 'asc' | 'desc';
  min_price?: string;
  max_price?: string;
  on_sale?: boolean;
  stock_status?: 'instock' | 'outofstock' | 'onbackorder';
  featured?: boolean;
  type?: string;
  exclude?: number[];
  slug?: string;
}

export interface WishlistItem {
  id: number;
  name: string;
  slug: string;
  price: string;
  image: WCImage | null;
  permalink: string;
  addedAt: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

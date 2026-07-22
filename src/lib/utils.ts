import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { WCPrices, WCProduct, WCImage } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a WooCommerce Store API price value.
 * Store API returns prices as integers in the smallest currency unit (cents).
 */
export function formatPrice(
  amount: string | number,
  minorUnit = 2,
  prefix = '$',
  suffix = '',
): string {
  const value = typeof amount === 'string' ? parseInt(amount, 10) : amount;
  if (isNaN(value)) return `${prefix}0.00${suffix}`;
  const divisor = Math.pow(10, minorUnit);
  const formatted = (value / divisor).toFixed(minorUnit);
  const [whole, decimal] = formatted.split('.');
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${prefix}${withCommas}.${decimal}${suffix}`;
}

export function formatPrices(prices: WCPrices): {
  current: string;
  regular: string;
  isOnSale: boolean;
  range: string | null;
} {
  const { currency_minor_unit: minor, currency_prefix: prefix, currency_suffix: suffix } = prices;
  const fmt = (v: string) => formatPrice(v, minor, prefix, suffix);

  const isOnSale = Boolean(prices.sale_price && prices.sale_price !== prices.regular_price);
  const range = prices.price_range
    ? `${fmt(prices.price_range.min_amount)} – ${fmt(prices.price_range.max_amount)}`
    : null;

  return {
    current: fmt(prices.price),
    regular: fmt(prices.regular_price),
    isOnSale,
    range,
  };
}

export function getProductDisplayPrice(product: WCProduct): string {
  const { prices } = product;
  if (prices.price_range) {
    return formatPrice(prices.price_range.min_amount, prices.currency_minor_unit, prices.currency_prefix, prices.currency_suffix)
      + ' – '
      + formatPrice(prices.price_range.max_amount, prices.currency_minor_unit, prices.currency_prefix, prices.currency_suffix);
  }
  return formatPrice(prices.price, prices.currency_minor_unit, prices.currency_prefix, prices.currency_suffix);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function getFirstProductImage(product: WCProduct): WCImage | null {
  return product.images?.[0] ?? null;
}

export function isProductVariable(product: WCProduct): boolean {
  return product.type === 'variable' && product.variations.length > 0;
}

export function needsNativeCheckout(product: WCProduct): boolean {
  return ['grouped', 'external', 'composite', 'bundle', 'woosb'].includes(product.type);
}

export function buildProductUrl(slug: string, baseUrl?: string): string {
  const base = baseUrl || import.meta.env.VITE_WC_BASE_URL || '';
  return `${base}/product/${slug}`;
}

export function buildCategoryUrl(slug: string): string {
  return `/category/${slug}`;
}

export function parseRating(rating: string): number {
  return parseFloat(rating) || 0;
}

export function formatRating(rating: string): string {
  return parseFloat(rating).toFixed(1);
}

// WooCommerce prices come in as integer strings (cents)
// currency_minor_unit tells us how many decimal places
export function pricesAreEqual(a: WCPrices | undefined, b: WCPrices | undefined): boolean {
  if (!a || !b) return false;
  return a.price === b.price && a.currency_code === b.currency_code;
}

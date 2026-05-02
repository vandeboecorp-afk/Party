/**
 * WordPress REST API client for static content pages.
 * Used for About Us, Delivery, Contact, etc. content that lives in WordPress.
 */

import type { WPPage } from './types';

const BASE_URL = import.meta.env.VITE_WC_BASE_URL || 'https://partyplanetbrandon.com';
const WP_API = `${BASE_URL}/wp-json/wp/v2`;

async function wpFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${WP_API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`WordPress API error: ${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export async function getPage(slug: string): Promise<WPPage | null> {
  try {
    const pages = await wpFetch<WPPage[]>(`/pages?slug=${encodeURIComponent(slug)}&_fields=id,slug,title,content,excerpt,link,modified`);
    return pages[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPages(slugs: string[]): Promise<WPPage[]> {
  try {
    const slugParam = slugs.map(encodeURIComponent).join(',');
    return await wpFetch<WPPage[]>(`/pages?slug=${slugParam}&_fields=id,slug,title,content,excerpt,link,modified&per_page=50`);
  } catch {
    return [];
  }
}

export async function getMenuItems(menuLocation?: string): Promise<Array<{ id: number; title: string; url: string; parent: number; order: number }>> {
  // WordPress does not expose menus via REST API by default.
  // If the site has the WP REST API Menus plugin or similar, use it here.
  // For now, navigation is statically defined in the Header component.
  void menuLocation;
  return [];
}

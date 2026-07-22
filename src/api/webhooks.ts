/**
 * Real-time client. Connects to the backend Socket.io server to receive live
 * product, inventory, and order updates that originate from WooCommerce
 * webhooks (see server/src/sockets/index.ts).
 */

import { io, type Socket } from 'socket.io-client';
import { getAccessToken, API_URL } from './client';

let socket: Socket | null = null;

export function connectWebSocket(): Socket {
  if (socket?.connected) return socket;
  if (socket) return socket; // connecting

  socket = io(API_URL, {
    withCredentials: true,
    autoConnect: true,
    auth: { token: getAccessToken() ?? undefined },
    transports: ['websocket', 'polling'],
  });
  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectWebSocket(): void {
  socket?.disconnect();
  socket = null;
}

// ─── Subscription helpers ─────────────────────────────────────────────────────

export function subscribeToProductUpdates(productId: number | string): void {
  connectWebSocket().emit('subscribe:product', productId);
}
export function unsubscribeFromProductUpdates(productId: number | string): void {
  socket?.emit('unsubscribe:product', productId);
}
export function subscribeToInventoryUpdates(): void {
  connectWebSocket().emit('subscribe:inventory');
}
export function subscribeToOrderUpdates(orderId: number | string): void {
  connectWebSocket().emit('subscribe:order', orderId);
}
export function subscribeToAdminNotifications(): void {
  connectWebSocket().emit('subscribe:admin');
}

// ─── Event payload types ──────────────────────────────────────────────────────

export interface ProductUpdatePayload {
  id: number;
  name?: string;
  price?: string;
  stock_status?: string;
  stock_quantity?: number | null;
}
export interface InventoryChangePayload {
  productId: number;
  stockStatus: string;
  stockQuantity: number | null;
}
export interface OrderStatusPayload {
  orderId: number;
  status: string;
}
export interface AdminNotificationPayload {
  type: string;
  message: string;
  data?: unknown;
}

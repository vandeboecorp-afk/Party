/**
 * React hooks for the real-time layer. Wraps the Socket.io client in
 * `src/api/webhooks.ts` with lifecycle-safe subscriptions.
 */

import { useEffect, useRef, useState } from 'react';
import {
  connectWebSocket,
  disconnectWebSocket,
  subscribeToProductUpdates,
  unsubscribeFromProductUpdates,
  subscribeToInventoryUpdates,
  subscribeToOrderUpdates,
  type ProductUpdatePayload,
  type InventoryChangePayload,
  type OrderStatusPayload,
} from '../api/webhooks';

/** Establish (and, on unmount of the last consumer, keep) the connection. */
export function useWebSocket(): { connected: boolean } {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = connectWebSocket();
    setConnected(socket.connected);
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  return { connected };
}

/** Listen for updates to a single product (price, stock, etc.). */
export function useProductUpdates(
  productId: number | string | undefined,
  callback: (payload: ProductUpdatePayload) => void,
): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (productId === undefined) return;
    const socket = connectWebSocket();
    subscribeToProductUpdates(productId);
    const onProduct = (payload: ProductUpdatePayload) => cbRef.current(payload);
    // An inventory change carries no name/price — map it onto the product shape.
    const onInventory = (payload: InventoryChangePayload) =>
      cbRef.current({
        id: payload.productId,
        stock_status: payload.stockStatus,
        stock_quantity: payload.stockQuantity,
      });
    socket.on('product:updated', onProduct);
    socket.on('inventory:changed', onInventory);
    return () => {
      unsubscribeFromProductUpdates(productId);
      socket.off('product:updated', onProduct);
      socket.off('inventory:changed', onInventory);
    };
  }, [productId]);
}

/** Listen for store-wide inventory changes. */
export function useInventoryUpdates(
  callback: (payload: InventoryChangePayload) => void,
): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    const socket = connectWebSocket();
    subscribeToInventoryUpdates();
    const handler = (payload: InventoryChangePayload) => cbRef.current(payload);
    socket.on('inventory:changed', handler);
    return () => {
      socket.off('inventory:changed', handler);
    };
  }, []);
}

/** Listen for status changes on a specific order. */
export function useOrderUpdates(
  orderId: number | string | undefined,
  callback: (payload: OrderStatusPayload) => void,
): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (orderId === undefined) return;
    const socket = connectWebSocket();
    subscribeToOrderUpdates(orderId);
    const handler = (payload: OrderStatusPayload) => cbRef.current(payload);
    socket.on('order:status', handler);
    return () => {
      socket.off('order:status', handler);
    };
  }, [orderId]);
}

/** Tear down the shared socket — call once on app unmount if desired. */
export function useWebSocketCleanup(): void {
  useEffect(() => () => disconnectWebSocket(), []);
}

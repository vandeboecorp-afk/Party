import { Server as HttpServer } from 'http';
import { Server as SocketServer, type Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import type { JwtPayload } from '../types';

/**
 * Socket.io server for real-time updates.
 *
 * Rooms:
 *   - `product:<id>`   → updates for a single product
 *   - `inventory`      → all inventory/stock changes
 *   - `order:<id>`     → status updates for a single order
 *   - `admin`          → admin-only notifications (new orders, bookings)
 *
 * JWT auth is optional: anonymous sockets may subscribe to public product and
 * inventory rooms, but the `admin` room requires a valid admin token.
 */

let io: SocketServer | null = null;

interface SocketData {
  userId?: string;
  role?: string;
}

export function initSocket(server: HttpServer): SocketServer {
  io = new SocketServer(server, {
    cors: { origin: env.frontendUrls, credentials: true },
  });

  // Attach identity from an optional JWT (handshake auth.token or query token).
  io.use((socket, next) => {
    const token =
      (socket.handshake.auth?.token as string | undefined) ??
      (socket.handshake.query?.token as string | undefined);
    if (token) {
      try {
        const payload = jwt.verify(token, env.jwt.secret) as JwtPayload;
        (socket.data as SocketData).userId = payload.sub;
        (socket.data as SocketData).role = payload.role;
      } catch {
        // Invalid token → treat as anonymous rather than rejecting the socket.
      }
    }
    next();
  });

  io.on('connection', (socket: Socket) => {
    logger.debug(`Socket connected: ${socket.id}`);

    socket.on('subscribe:product', (productId: number | string) => {
      socket.join(`product:${productId}`);
    });
    socket.on('unsubscribe:product', (productId: number | string) => {
      socket.leave(`product:${productId}`);
    });

    socket.on('subscribe:inventory', () => {
      socket.join('inventory');
    });

    socket.on('subscribe:order', (orderId: number | string) => {
      // Only the owner/admin should get order updates. Room membership alone is
      // low-risk (updates carry no secrets), but gate admin-wide streams below.
      socket.join(`order:${orderId}`);
    });

    socket.on('subscribe:admin', () => {
      if ((socket.data as SocketData).role === 'admin') {
        socket.join('admin');
      } else {
        socket.emit('error', { message: 'admin subscription requires admin role' });
      }
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('Socket.io initialised.');
  return io;
}

function emit(room: string, event: string, payload: unknown): void {
  if (!io) return;
  io.to(room).emit(event, payload);
}

/** Broadcast helpers used by controllers/webhooks. */
export const realtime = {
  productUpdated(product: { id: number; [k: string]: unknown }): void {
    emit(`product:${product.id}`, 'product:updated', product);
    emit('inventory', 'product:updated', product);
  },

  productDeleted(productId: number): void {
    emit(`product:${productId}`, 'product:deleted', { id: productId });
    emit('inventory', 'product:deleted', { id: productId });
  },

  inventoryChanged(payload: {
    productId: number;
    stockStatus: string;
    stockQuantity: number | null;
  }): void {
    emit('inventory', 'inventory:changed', payload);
    emit(`product:${payload.productId}`, 'inventory:changed', payload);
  },

  orderStatusChanged(payload: { orderId: number; status: string }): void {
    emit(`order:${payload.orderId}`, 'order:status', payload);
    emit('admin', 'order:status', payload);
  },

  adminNotification(payload: { type: string; message: string; data?: unknown }): void {
    emit('admin', 'admin:notification', payload);
  },
};

export function getIo(): SocketServer | null {
  return io;
}

import { randomUUID } from 'crypto';
import type { Cart, CartLine } from '../types';

/**
 * Session-based server cart. WooCommerce has no native cart API on the v3 REST
 * endpoint, so carts are held here keyed by a cart id the client stores. Carts
 * expire after inactivity to bound memory.
 */

const CART_TTL_MS = 1000 * 60 * 60 * 24; // 24h

interface StoredCart extends Cart {
  expiresAt: number;
}

const carts = new Map<string, StoredCart>();

setInterval(() => {
  const now = Date.now();
  for (const [id, cart] of carts.entries()) {
    if (cart.expiresAt < now) carts.delete(id);
  }
}, 1000 * 60 * 30).unref();

function recalc(cart: StoredCart): void {
  cart.subtotal = Number(
    cart.lines.reduce((sum, l) => sum + l.price * l.quantity, 0).toFixed(2),
  );
  cart.itemCount = cart.lines.reduce((sum, l) => sum + l.quantity, 0);
  cart.updatedAt = Date.now();
  cart.expiresAt = Date.now() + CART_TTL_MS;
}

function toPublic(cart: StoredCart): Cart {
  const { expiresAt: _expiresAt, ...rest } = cart;
  return rest;
}

function getOrCreate(cartId?: string): StoredCart {
  if (cartId) {
    const existing = carts.get(cartId);
    if (existing && existing.expiresAt >= Date.now()) return existing;
  }
  const id = cartId ?? randomUUID();
  const cart: StoredCart = {
    id,
    lines: [],
    subtotal: 0,
    itemCount: 0,
    updatedAt: Date.now(),
    expiresAt: Date.now() + CART_TTL_MS,
  };
  carts.set(id, cart);
  return cart;
}

export const cartStore = {
  get(cartId?: string): Cart {
    return toPublic(getOrCreate(cartId));
  },

  addItem(
    cartId: string | undefined,
    line: Omit<CartLine, 'itemId'>,
  ): Cart {
    const cart = getOrCreate(cartId);
    // Merge same product+variation lines.
    const existing = cart.lines.find(
      (l) => l.productId === line.productId && l.variationId === line.variationId,
    );
    if (existing) {
      existing.quantity += line.quantity;
    } else {
      cart.lines.push({ ...line, itemId: randomUUID() });
    }
    recalc(cart);
    return toPublic(cart);
  },

  updateItem(cartId: string, itemId: string, quantity: number): Cart {
    const cart = getOrCreate(cartId);
    const line = cart.lines.find((l) => l.itemId === itemId);
    if (line) {
      if (quantity <= 0) {
        cart.lines = cart.lines.filter((l) => l.itemId !== itemId);
      } else {
        line.quantity = quantity;
      }
    }
    recalc(cart);
    return toPublic(cart);
  },

  removeItem(cartId: string, itemId: string): Cart {
    const cart = getOrCreate(cartId);
    cart.lines = cart.lines.filter((l) => l.itemId !== itemId);
    recalc(cart);
    return toPublic(cart);
  },

  clear(cartId: string): Cart {
    const cart = getOrCreate(cartId);
    cart.lines = [];
    recalc(cart);
    return toPublic(cart);
  },
};

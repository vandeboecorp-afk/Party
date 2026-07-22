import { type Request, type Response } from 'express';
import { z } from 'zod';
import { cartStore } from '../services/cartStore';
import { woocommerce } from '../services/woocommerce';

/**
 * Session cart endpoints. The client passes its cart id via the `x-cart-id`
 * header (or `cartId` in the body); the response always echoes the id so a new
 * cart's id can be persisted client-side.
 */

function cartIdFrom(req: Request): string | undefined {
  const header = req.header('x-cart-id');
  const body = (req.body as { cartId?: string } | undefined)?.cartId;
  return header ?? body ?? undefined;
}

const addSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
  variationId: z.number().int().positive().optional(),
});

export const cartController = {
  /** GET /api/cart */
  get(req: Request, res: Response): void {
    const cart = cartStore.get(cartIdFrom(req));
    res.json({ data: cart });
  },

  /** POST /api/cart/add — enriches the line from live WooCommerce product data. */
  async add(req: Request, res: Response): Promise<void> {
    const { productId, quantity, variationId } = addSchema.parse(req.body);
    const product = await woocommerce.getProduct(productId);
    const cart = cartStore.addItem(cartIdFrom(req), {
      productId,
      variationId,
      name: product.name,
      price: Number(product.price) || 0,
      quantity,
      image: product.images[0]?.src,
      sku: product.sku,
    });
    res.status(201).json({ data: cart });
  },

  /** PUT /api/cart/update */
  update(req: Request, res: Response): void {
    const { itemId, quantity } = z
      .object({ itemId: z.string().min(1), quantity: z.number().int().min(0) })
      .parse(req.body);
    const cartId = cartIdFrom(req);
    const cart = cartStore.updateItem(cartId ?? '', itemId, quantity);
    res.json({ data: cart });
  },

  /** DELETE /api/cart/:itemId */
  remove(req: Request, res: Response): void {
    const itemId = z.string().min(1).parse(req.params.itemId);
    const cartId = cartIdFrom(req);
    const cart = cartStore.removeItem(cartId ?? '', itemId);
    res.json({ data: cart });
  },

  /** POST /api/cart/clear */
  clear(req: Request, res: Response): void {
    const cartId = cartIdFrom(req);
    const cart = cartStore.clear(cartId ?? '');
    res.json({ data: cart });
  },
};

import { type Request, type Response } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { env } from '../config/env';
import { cache } from '../services/cache';
import { realtime } from '../sockets';
import { emailService } from '../services/email';
import { logger } from '../utils/logger';
import { ApiError } from '../utils/ApiError';

/**
 * WooCommerce webhook receiver.
 *
 * WooCommerce signs each delivery with an HMAC-SHA256 of the raw body using the
 * webhook's shared secret, sent in `x-wc-webhook-signature` (base64). We verify
 * that before acting. The raw body is captured by express.raw() on this route.
 */

function verifySignature(rawBody: Buffer, signature: string | undefined): boolean {
  if (!env.woocommerce.webhookSecret) {
    // No secret configured — accept but warn (dev convenience).
    logger.warn('WC_WEBHOOK_SECRET not set — skipping webhook signature verification.');
    return true;
  }
  if (!signature) return false;
  const expected = createHmac('sha256', env.woocommerce.webhookSecret)
    .update(rawBody)
    .digest('base64');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

interface WooWebhookProduct {
  id: number;
  name?: string;
  stock_status?: string;
  stock_quantity?: number | null;
  price?: string;
}

interface WooWebhookOrder {
  id: number;
  status?: string;
  billing?: { email?: string; first_name?: string };
  line_items?: Array<{ name: string; quantity: number }>;
  total?: string;
  currency?: string;
}

export const webhookController = {
  /** POST /webhooks/woocommerce */
  async handle(req: Request, res: Response): Promise<void> {
    const rawBody = req.body as Buffer;
    const signature = req.header('x-wc-webhook-signature');

    if (!verifySignature(rawBody, signature)) {
      throw ApiError.unauthorized('Invalid webhook signature');
    }

    // WooCommerce sends a ping (empty body) when the webhook is first saved.
    const topic = req.header('x-wc-webhook-topic') ?? 'unknown';
    if (!rawBody || rawBody.length === 0) {
      logger.info(`WooCommerce webhook ping received (topic=${topic})`);
      res.status(200).json({ received: true });
      return;
    }

    let payload: WooWebhookProduct & WooWebhookOrder;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw ApiError.badRequest('Invalid JSON payload');
    }

    logger.info(`WooCommerce webhook: ${topic} (id=${payload.id})`);

    switch (topic) {
      case 'order.created':
        realtime.adminNotification({
          type: 'order.created',
          message: `New order #${payload.id}`,
          data: { orderId: payload.id, total: payload.total },
        });
        if (payload.billing?.email) {
          emailService
            .sendOrderConfirmation({
              to: payload.billing.email,
              orderId: payload.id,
              total: `${payload.currency ?? 'USD'} ${payload.total ?? ''}`,
              items: (payload.line_items ?? []).map((li) => ({ name: li.name, quantity: li.quantity })),
            })
            .catch((err) => logger.error('order.created email failed', err));
        }
        break;

      case 'order.updated':
      case 'order.completed':
        if (payload.status) {
          realtime.orderStatusChanged({ orderId: payload.id, status: payload.status });
        }
        break;

      case 'product.updated':
        await cache.invalidate(`product:${payload.id}`);
        await cache.invalidate('products:*');
        realtime.productUpdated({
          id: payload.id,
          name: payload.name,
          price: payload.price,
          stock_status: payload.stock_status,
          stock_quantity: payload.stock_quantity ?? null,
        });
        if (payload.stock_status !== undefined) {
          realtime.inventoryChanged({
            productId: payload.id,
            stockStatus: payload.stock_status,
            stockQuantity: payload.stock_quantity ?? null,
          });
        }
        break;

      case 'product.deleted':
        await cache.invalidate(`product:${payload.id}`);
        await cache.invalidate('products:*');
        realtime.productDeleted(payload.id);
        break;

      default:
        logger.debug(`Unhandled WooCommerce webhook topic: ${topic}`);
    }

    res.status(200).json({ received: true });
  },
};

import { type Request, type Response } from 'express';
import { z } from 'zod';
import { stripeService } from '../services/stripe';
import { woocommerce } from '../services/woocommerce';
import { realtime } from '../sockets';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';
import type { AuthedRequest } from '../types';

const intentSchema = z.object({
  amount: z.number().positive(), // in dollars
  currency: z.string().length(3).optional(),
  orderId: z.union([z.string(), z.number()]).optional(),
  email: z.string().email().optional(),
});

export const paymentController = {
  /** POST /api/payment/intent */
  async createIntent(req: AuthedRequest, res: Response): Promise<void> {
    if (!stripeService.isConfigured()) {
      throw ApiError.serviceUnavailable('Payments are not enabled.');
    }
    const body = intentSchema.parse(req.body);
    const intent = await stripeService.createPaymentIntent({
      amountCents: Math.round(body.amount * 100),
      currency: body.currency,
      orderId: body.orderId !== undefined ? String(body.orderId) : undefined,
      customerEmail: body.email ?? req.user?.email,
    });
    res.status(201).json({
      data: { clientSecret: intent.client_secret, paymentIntentId: intent.id },
    });
  },

  /** POST /api/payment/confirm — verify a PaymentIntent server-side. */
  async confirm(req: Request, res: Response): Promise<void> {
    const { paymentIntentId } = z
      .object({ paymentIntentId: z.string().min(1) })
      .parse(req.body);
    const intent = await stripeService.retrievePaymentIntent(paymentIntentId);
    res.json({
      data: { status: intent.status, amount: intent.amount, currency: intent.currency },
    });
  },

  /**
   * POST /api/payment/webhook — Stripe events.
   * Requires the raw body (configured in app.ts) for signature verification.
   */
  async webhook(req: Request, res: Response): Promise<void> {
    const signature = req.header('stripe-signature');
    if (!signature) throw ApiError.badRequest('Missing stripe-signature header');

    // req.body is a Buffer here thanks to express.raw() on this route.
    const event = stripeService.constructWebhookEvent(req.body as Buffer, signature);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as { id: string; metadata?: { orderId?: string } };
        const orderId = intent.metadata?.orderId;
        if (orderId) {
          try {
            await woocommerce.markOrderPaid(Number(orderId), intent.id);
            realtime.orderStatusChanged({ orderId: Number(orderId), status: 'processing' });
            logger.info(`Order #${orderId} marked paid via Stripe ${intent.id}`);
          } catch (err) {
            logger.error(`Failed to mark order #${orderId} paid`, err);
          }
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const intent = event.data.object as { id: string; metadata?: { orderId?: string } };
        logger.warn(`Payment failed for intent ${intent.id} (order ${intent.metadata?.orderId ?? 'n/a'})`);
        break;
      }
      default:
        logger.debug(`Unhandled Stripe event: ${event.type}`);
    }

    res.json({ received: true });
  },
};

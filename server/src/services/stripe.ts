import Stripe from 'stripe';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { ApiError } from '../utils/ApiError';

/**
 * Stripe wrapper. Instantiated lazily so the server can boot without a key;
 * payment endpoints then respond 503 rather than crashing at startup.
 */

let client: Stripe | null = null;

function getClient(): Stripe {
  if (!env.stripe.secretKey) {
    throw ApiError.serviceUnavailable('Stripe is not configured on the server.');
  }
  if (!client) {
    client = new Stripe(env.stripe.secretKey, { apiVersion: '2023-10-16' });
  }
  return client;
}

export const stripeService = {
  isConfigured(): boolean {
    return Boolean(env.stripe.secretKey);
  },

  /**
   * Create a PaymentIntent for a given amount (in the smallest currency unit,
   * e.g. cents). `orderId` is attached as metadata for reconciliation via the
   * Stripe webhook.
   */
  async createPaymentIntent(params: {
    amountCents: number;
    currency?: string;
    orderId?: string;
    customerEmail?: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.PaymentIntent> {
    if (!Number.isInteger(params.amountCents) || params.amountCents <= 0) {
      throw ApiError.badRequest('amount must be a positive integer number of cents');
    }
    const intent = await getClient().paymentIntents.create({
      amount: params.amountCents,
      currency: params.currency ?? 'usd',
      automatic_payment_methods: { enabled: true },
      receipt_email: params.customerEmail,
      metadata: {
        ...(params.orderId ? { orderId: params.orderId } : {}),
        ...(params.metadata ?? {}),
      },
    });
    logger.info(`Created PaymentIntent ${intent.id} for ${params.amountCents} ${intent.currency}`);
    return intent;
  },

  async retrievePaymentIntent(id: string): Promise<Stripe.PaymentIntent> {
    return getClient().paymentIntents.retrieve(id);
  },

  async refund(paymentIntentId: string, amountCents?: number): Promise<Stripe.Refund> {
    return getClient().refunds.create({
      payment_intent: paymentIntentId,
      amount: amountCents,
    });
  },

  /**
   * Verify and parse a Stripe webhook payload. `rawBody` MUST be the raw,
   * unparsed request body (Buffer) for signature verification to succeed.
   */
  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    if (!env.stripe.webhookSecret) {
      throw ApiError.serviceUnavailable('Stripe webhook secret is not configured.');
    }
    try {
      return getClient().webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
    } catch (err) {
      logger.error('Stripe webhook signature verification failed', err);
      throw ApiError.badRequest('Invalid Stripe webhook signature');
    }
  },
};

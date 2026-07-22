import { type Response } from 'express';
import { z } from 'zod';
import { woocommerce } from '../services/woocommerce';
import { userStore } from '../services/userStore';
import { emailService } from '../services/email';
import { realtime } from '../sockets';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';
import type { AuthedRequest } from '../types';

const addressSchema = z
  .object({
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    address_1: z.string().optional(),
    address_2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postcode: z.string().optional(),
    country: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
  })
  .passthrough();

const createOrderSchema = z.object({
  lineItems: z
    .array(
      z.object({
        product_id: z.number().int().positive(),
        variation_id: z.number().int().positive().optional(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
  billing: addressSchema.optional(),
  shipping: addressSchema.optional(),
  paymentMethod: z.string().optional(),
  paymentMethodTitle: z.string().optional(),
  transactionId: z.string().optional(),
  setPaid: z.boolean().optional(),
});

/** Resolve the WooCommerce customer id for the authenticated user, if any. */
function wooCustomerIdFor(req: AuthedRequest): number | undefined {
  if (!req.user) return undefined;
  const stored = userStore.findById(req.user.id);
  return stored?.wooCustomerId;
}

export const orderController = {
  /** POST /api/orders */
  async create(req: AuthedRequest, res: Response): Promise<void> {
    const body = createOrderSchema.parse(req.body);
    const order = await woocommerce.createOrder({
      lineItems: body.lineItems,
      billing: body.billing,
      shipping: body.shipping,
      customerId: wooCustomerIdFor(req),
      paymentMethod: body.paymentMethod,
      paymentMethodTitle: body.paymentMethodTitle,
      transactionId: body.transactionId,
      setPaid: body.setPaid,
    });

    // Fire-and-forget confirmation email + admin realtime notification.
    const email = (body.billing?.email as string | undefined) ?? req.user?.email;
    if (email) {
      emailService
        .sendOrderConfirmation({
          to: email,
          orderId: order.id,
          total: `${order.currency} ${order.total}`,
          items: body.lineItems.map((li) => ({
            name: `Product #${li.product_id}`,
            quantity: li.quantity,
          })),
        })
        .catch((err) => logger.error('order confirmation email failed', err));
    }
    realtime.adminNotification({
      type: 'order.created',
      message: `New order #${order.id} placed`,
      data: { orderId: order.id, total: order.total },
    });

    res.status(201).json({ data: order });
  },

  /** GET /api/orders — the authenticated user's orders */
  async list(req: AuthedRequest, res: Response): Promise<void> {
    const customerId = wooCustomerIdFor(req);
    if (!customerId) {
      // No linked WooCommerce customer → no orders to show.
      res.json({ data: [] });
      return;
    }
    const orders = await woocommerce.getCustomerOrders(customerId);
    res.json({ data: orders });
  },

  /** GET /api/orders/:id */
  async detail(req: AuthedRequest, res: Response): Promise<void> {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const order = await woocommerce.getOrder(id);

    // Customers may only view their own orders; admins may view any.
    if (req.user?.role !== 'admin') {
      const customerId = wooCustomerIdFor(req);
      if (order.customer_id && customerId !== order.customer_id) {
        throw ApiError.forbidden('You do not have access to this order');
      }
    }
    res.json({ data: order });
  },

  /** PUT /api/orders/:id/status — admin only */
  async updateStatus(req: AuthedRequest, res: Response): Promise<void> {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const { status } = z.object({ status: z.string().min(1) }).parse(req.body);
    const order = await woocommerce.updateOrderStatus(id, status);
    realtime.orderStatusChanged({ orderId: id, status: order.status });
    res.json({ data: order });
  },
};

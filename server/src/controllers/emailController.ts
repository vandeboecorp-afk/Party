import { type Request, type Response } from 'express';
import { z } from 'zod';
import { emailService } from '../services/email';
import { realtime } from '../sockets';

export const emailController = {
  /** POST /api/email/order-confirmation */
  async orderConfirmation(req: Request, res: Response): Promise<void> {
    const body = z
      .object({
        to: z.string().email(),
        orderId: z.union([z.string(), z.number()]),
        total: z.string(),
        items: z.array(z.object({ name: z.string(), quantity: z.number().int().positive() })),
      })
      .parse(req.body);
    await emailService.sendOrderConfirmation(body);
    res.json({ data: { sent: true } });
  },

  /** POST /api/email/shipping-notification */
  async shippingNotification(req: Request, res: Response): Promise<void> {
    const body = z
      .object({
        to: z.string().email(),
        orderId: z.union([z.string(), z.number()]),
        trackingNumber: z.string().optional(),
        carrier: z.string().optional(),
      })
      .parse(req.body);
    await emailService.sendShippingNotification(body);
    res.json({ data: { sent: true } });
  },

  /** POST /api/email/booking-inquiry — custom service booking form. */
  async bookingInquiry(req: Request, res: Response): Promise<void> {
    const body = z
      .object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        eventDate: z.string().optional(),
        service: z.string().optional(),
        message: z.string().min(1),
      })
      .parse(req.body);
    await emailService.sendBookingInquiry(body);
    realtime.adminNotification({
      type: 'booking.inquiry',
      message: `New booking inquiry from ${body.name}`,
      data: { name: body.name, service: body.service, eventDate: body.eventDate },
    });
    res.status(201).json({ data: { sent: true } });
  },
};

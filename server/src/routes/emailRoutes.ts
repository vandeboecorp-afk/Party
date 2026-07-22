import { Router } from 'express';
import { emailController } from '../controllers/emailController';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public: booking inquiries from the custom-services form (rate limited).
router.post(
  '/booking-inquiry',
  rateLimiter({ windowMs: 10 * 60 * 1000, max: 10, keyPrefix: 'booking' }),
  emailController.bookingInquiry,
);

// Admin-triggered transactional emails.
router.post('/order-confirmation', requireAuth, requireAdmin, emailController.orderConfirmation);
router.post('/shipping-notification', requireAuth, requireAdmin, emailController.shippingNotification);

export default router;

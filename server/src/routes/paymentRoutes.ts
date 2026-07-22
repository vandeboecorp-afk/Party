import { Router } from 'express';
import { paymentController } from '../controllers/paymentController';
import { optionalAuth } from '../middleware/auth';

// Note: the Stripe webhook route is mounted separately in app.ts because it
// needs the raw (unparsed) body for signature verification.
const router = Router();

router.post('/intent', optionalAuth, paymentController.createIntent);
router.post('/confirm', paymentController.confirm);

export default router;

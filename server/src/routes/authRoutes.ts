import { Router } from 'express';
import { authController } from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Throttle credential endpoints to slow down brute-force attempts.
const authLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 30, keyPrefix: 'auth' });

router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/refresh', authController.refresh);
router.get('/me', requireAuth, authController.me);

export default router;

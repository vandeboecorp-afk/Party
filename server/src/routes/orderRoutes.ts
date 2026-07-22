import { Router } from 'express';
import { orderController } from '../controllers/orderController';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// All order routes require authentication.
router.use(requireAuth);

router.post('/', orderController.create);
router.get('/', orderController.list);
router.get('/:id', orderController.detail);
router.put('/:id/status', requireAdmin, orderController.updateStatus);

export default router;

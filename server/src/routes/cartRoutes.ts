import { Router } from 'express';
import { cartController } from '../controllers/cartController';

const router = Router();

router.get('/', cartController.get);
router.post('/add', cartController.add);
router.put('/update', cartController.update);
router.post('/clear', cartController.clear);
router.delete('/:itemId', cartController.remove);

export default router;

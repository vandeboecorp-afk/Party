import { Router } from 'express';
import { productController } from '../controllers/productController';

const router = Router();

// Order matters: specific paths before the :id param route.
router.get('/search', productController.search);
router.get('/filter', productController.filter);
router.get('/:id', productController.detail);
router.get('/', productController.list);

export default router;

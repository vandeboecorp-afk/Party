import { Router } from 'express';
import productRoutes from './productRoutes';
import cartRoutes from './cartRoutes';
import orderRoutes from './orderRoutes';
import authRoutes from './authRoutes';
import paymentRoutes from './paymentRoutes';
import emailRoutes from './emailRoutes';
import { productController } from '../controllers/productController';

const router = Router();

// Categories live at the top level per the API spec.
router.get('/categories', productController.categories);

router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/auth', authRoutes);
router.use('/payment', paymentRoutes);
router.use('/email', emailRoutes);

export default router;

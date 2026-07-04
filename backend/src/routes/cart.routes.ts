import { Router } from 'express';
import * as cartController from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', cartController.addToCart);
router.get('/', cartController.getCart);
router.patch('/:id', cartController.updateQuantity);
router.delete('/:id', cartController.removeFromCart);
router.delete('/all/clear', cartController.clearCart);

export default router;

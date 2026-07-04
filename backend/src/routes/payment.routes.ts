import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/pay', paymentController.processPayment);
router.get('/history', paymentController.getMyTransactions);
router.get('/:id', paymentController.getTransactionById);

export default router;

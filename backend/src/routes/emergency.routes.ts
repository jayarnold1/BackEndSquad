import { Router } from 'express';
import * as emergencyController from '../controllers/emergency.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/trigger', emergencyController.triggerEmergency);
router.get('/all', emergencyController.getAllCalls);
router.patch('/:id/status', emergencyController.updateStatus);

export default router;

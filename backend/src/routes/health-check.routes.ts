import { Router } from 'express';
import * as healthCheckController from '../controllers/health-check.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/submit', healthCheckController.submitCheckup);

export default router;

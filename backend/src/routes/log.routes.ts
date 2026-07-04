import { Router } from 'express';
import * as logController from '../controllers/log.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/all', logController.getAllLogs);

router.get('/me', logController.getMyLogs);

export default router;

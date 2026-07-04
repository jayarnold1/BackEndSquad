import { Router } from 'express';
import * as healthRecordController from '../controllers/health-record.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', healthRecordController.createRecord);
router.get('/', healthRecordController.getUserRecords);
router.get('/tips/personalized', healthRecordController.getPersonalizedTips);
router.get('/:id', healthRecordController.getRecordById);
router.patch('/:id', healthRecordController.updateRecord);
router.delete('/:id', healthRecordController.deleteRecord);

export default router;

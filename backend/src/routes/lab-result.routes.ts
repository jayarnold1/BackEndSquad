import { Router } from 'express';
import * as labResultController from '../controllers/lab-result.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', labResultController.addLabResult);
router.get('/', labResultController.getUserLabResults);
router.get('/:id', labResultController.getLabResultById);
router.patch('/:id', labResultController.updateLabResult);
router.delete('/:id', labResultController.deleteLabResult);

export default router;

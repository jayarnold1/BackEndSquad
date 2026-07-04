import { Router } from 'express';
import * as scheduleController from '../controllers/schedule.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/doctor/:doctorId', scheduleController.getDoctorSchedules);

router.use(authenticate);

router.post('/', scheduleController.addSchedule);
router.delete('/:id', scheduleController.deleteSchedule);

export default router;

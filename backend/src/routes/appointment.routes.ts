import { Router } from 'express';
import * as appointmentController from '../controllers/appointment.controller';
import { authenticate, authorizeUser, authorizeDoctor } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', authorizeUser, appointmentController.createAppointment);
router.get('/', appointmentController.getUserAppointments);
router.get('/all', appointmentController.getUserAppointments);
router.get('/doctor', authorizeDoctor, appointmentController.getDoctorAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.get('/:id/calendar', appointmentController.getCalendarLink);
router.patch('/:id', appointmentController.updateAppointment);
router.patch('/:id/cancel', appointmentController.cancelAppointment);
router.delete('/:id', appointmentController.deleteAppointment);

export default router;

import { Router } from 'express';
import authRoutes from './auth.routes';
import publicRoutes from './public.routes';
import adminRoutes from './admin.routes';
import healthRecordRoutes from './health-record.routes';
import appointmentRoutes from './appointment.routes';
import chatRoutes from './chat.routes';
import cartRoutes from './cart.routes';
import prescriptionRoutes from './prescription.routes';
import labResultRoutes from './lab-result.routes';
import reviewRoutes from './review.routes';
import donationRoutes from './donation.routes';
import logRoutes from './log.routes';
import emergencyRoutes from './emergency.routes';
import forumRoutes from './forum.routes';
import orderRoutes from './order.routes';
import scheduleRoutes from './schedule.routes';
import referralRoutes from './referral.routes';
import hospitalRoutes from './hospital.routes';
import healthCheckRoutes from './health-check.routes';
import paymentRoutes from './payment.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/admin', adminRoutes);
router.use('/health-records', healthRecordRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/chats', chatRoutes);
router.use('/cart', cartRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/lab-results', labResultRoutes);
router.use('/reviews', reviewRoutes);
router.use('/donations', donationRoutes);
router.use('/logs', logRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/forums', forumRoutes);
router.use('/orders', orderRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/referrals', referralRoutes);
router.use('/hospitals', hospitalRoutes);
router.use('/health-check', healthCheckRoutes);
router.use('/payments', paymentRoutes);

export default router;


import { Router } from 'express';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import * as adminController from '../controllers/admin.controller';

const router = Router();

// All admin routes require authentication
router.use(authenticate);

// ===== DASHBOARD =====
router.get('/dashboard/stats', adminController.getDashboardStats);

// ===== INVENTORY =====
router.post('/medicine', adminController.addMedicine);
router.patch('/medicine/stock', adminController.updateMedicineStock);
router.post('/equipment', adminController.addEquipment);
router.patch('/equipment/stock', adminController.updateEquipmentStock);
router.patch('/blood-stock', adminController.updateBloodStock);

// ===== DOCTORS =====
router.get('/doctors', adminController.getDoctors);
router.patch('/doctors/:id', adminController.updateDoctor);
router.delete('/doctors/:id', adminController.deleteDoctor);

// ===== USERS =====
router.get('/users', adminController.getUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);

// ===== NOTIFICATIONS =====
router.post('/notifications', adminController.sendNotification);
router.get('/notifications', adminController.getNotifications);

// ===== HEALTH TIPS =====
router.get('/health-tips', adminController.getHealthTips);
router.post('/health-tips', adminController.createHealthTip);
router.put('/health-tips/:id', adminController.updateHealthTip);
router.delete('/health-tips/:id', adminController.deleteHealthTip);

// ===== SCHEDULES =====
router.get('/schedules', adminController.getDoctorSchedules);

// ===== APPOINTMENTS (admin view) =====
router.get('/appointments', adminController.getAllAppointments);
router.patch('/appointments/:id/status', adminController.updateAppointmentStatus);

export default router;

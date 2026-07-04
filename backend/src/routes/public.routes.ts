import { Router } from 'express';
import * as publicController from '../controllers/public.controller';

const router = Router();

// Doctors
router.get('/doctors', publicController.getDoctors);
router.get('/doctors/:id', publicController.getDoctorById);

// Outlet
router.get('/medicines', publicController.getMedicines);
router.get('/equipment', publicController.getEquipment);

// Blood Stock
router.get('/blood-stock', publicController.getBloodStock);

// Information
router.get('/health-tips', publicController.getHealthTips);
router.get('/air-quality', publicController.getAirQuality);
router.get('/provinces', publicController.getProvinces);
router.get('/districts', publicController.getDistricts);

export default router;

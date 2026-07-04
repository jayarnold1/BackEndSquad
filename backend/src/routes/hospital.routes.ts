import { Router } from 'express';
import * as hospitalController from '../controllers/hospital.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', hospitalController.getAllHospitals);
router.get('/:id', hospitalController.getHospitalStocks);
router.get('/:id/detail', hospitalController.getHospitalById);
router.get('/:id/medicines', hospitalController.getMedicinesByHospital);
router.get('/:id/equipment', hospitalController.getEquipmentByHospital);

// Admin only routes
router.post('/', authenticate, hospitalController.createHospital);
router.patch('/:id', authenticate, hospitalController.updateHospital);
router.delete('/:id', authenticate, hospitalController.deleteHospital);

export default router;  

import { Router } from 'express';
import * as prescriptionController from '../controllers/prescription.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', prescriptionController.createPrescription);
router.get('/', prescriptionController.getUserPrescriptions);
router.patch('/:id/redeem', prescriptionController.redeemPrescription);
router.patch('/:id', prescriptionController.updatePrescription);
router.delete('/:id', prescriptionController.deletePrescription);

export default router;

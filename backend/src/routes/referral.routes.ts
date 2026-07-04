import { Router } from 'express';
import * as referralController from '../controllers/referral.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', referralController.createReferral);
router.get('/', referralController.getUserReferrals);
router.patch('/:id/extend', referralController.extendReferral);
router.patch('/:id', referralController.updateReferral);
router.delete('/:id', referralController.deleteReferral);

export default router;

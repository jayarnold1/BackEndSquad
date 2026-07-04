import { Router } from 'express';
import * as donationController from '../controllers/donation.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', donationController.createDonation);
router.get('/history', donationController.getUserDonations);
router.patch('/:id', donationController.updateDonation);
router.delete('/:id', donationController.deleteDonation);
router.get('/points', donationController.getUserPoints);
router.get('/rewards', donationController.getAvailableRewards);
router.post('/rewards', donationController.createReward);
router.patch('/rewards/:id', donationController.updateReward);
router.delete('/rewards/:id', donationController.deleteReward);
router.get('/redemptions', donationController.getUserRedemptions);
router.post('/redeem', donationController.redeemReward);

export default router;

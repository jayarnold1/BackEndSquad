import { Router } from 'express';
import { register, login, googleLogin, forgotPassword, resetPassword, getProfile, verifyOTP, updateProfile, deleteAccount } from '../controllers/auth.controller';
import { registerValidation, loginValidation, validateRequest } from '../middleware/validator';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', registerValidation, validateRequest, register);
router.post('/login', loginValidation, validateRequest, login);
router.post('/verify-otp', verifyOTP);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/Me', authenticate, getProfile);
router.patch('/update-profile', authenticate, updateProfile);
router.delete('/delete-account', authenticate, deleteAccount);

export default router;

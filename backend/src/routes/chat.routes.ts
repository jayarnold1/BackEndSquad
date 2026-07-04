import { Router } from 'express';
import * as chatController from '../controllers/chat.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.post('/send', chatController.sendMessage);
router.get('/history/:userId', chatController.getChatHistory);
router.get('/admin/list', chatController.getAdminChatList);
router.get('/doctor/list', chatController.getDoctorChatList);
router.patch('/mark-read', chatController.markAsRead);
router.get('/cs-info', chatController.getCSInfo);
router.post('/upload', upload.single('file'), chatController.uploadFile);

export default router;

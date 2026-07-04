import { Router } from 'express';
import * as forumController from '../controllers/forum.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', forumController.createForum);
router.get('/', forumController.getAllForums);
router.get('/:id', forumController.getForumById);
router.patch('/:id', forumController.updateForum);
router.delete('/:id', forumController.deleteForum);
router.get('/:id/messages', forumController.getForumMessages);
router.post('/:id/messages', forumController.sendMessage);
router.patch('/messages/:messageId', forumController.updateMessage);
router.delete('/messages/:messageId', forumController.deleteMessage);
router.post('/messages/:messageId/like', forumController.toggleLike);

export default router;

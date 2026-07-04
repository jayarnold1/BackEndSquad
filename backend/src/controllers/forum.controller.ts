import { Response } from 'express';
import { ForumService } from '../services/forum.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createForum = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can create forums', 403);
      return;
    }
    const result = await ForumService.createForum(req.body);
    sendSuccess(res, result, 'Forum created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create forum', 500, error);
  }
};

export const getAllForums = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await ForumService.getAllForums();
    sendSuccess(res, result, 'Forums fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch forums', 500, error);
  }
};

export const getForumMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const forumId = parseInt(req.params.id);
    const result = await ForumService.getForumMessages(forumId);
    sendSuccess(res, result, 'Forum messages fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch messages', 500, error);
  }
};

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const forumId = parseInt(req.params.id);
    const userId = req.user.id;
    const { message, parentId } = req.body;
    const result = await ForumService.sendMessage(forumId, userId, message, parentId);
    sendSuccess(res, result, 'Message sent to forum');
  } catch (error: any) {
    sendError(res, 'Failed to send message', 500, error);
  }
};

export const updateMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const messageId = parseInt(req.params.messageId);
    const userId = req.user.id;
    const { message } = req.body;
    const result = await ForumService.updateMessage(messageId, userId, message);
    sendSuccess(res, result, 'Message updated successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to update message', 400, error);
  }
};

export const deleteMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const messageId = parseInt(req.params.messageId);
    const userId = req.user.id;
    const role = req.user.role;
    await ForumService.deleteMessage(messageId, userId, role);
    sendSuccess(res, null, 'Message deleted successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to delete message', 400, error);
  }
};

export const toggleLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const messageId = parseInt(req.params.messageId);
    const userId = req.user.id;
    const result = await ForumService.toggleLike(messageId, userId);
    sendSuccess(res, result, result.liked ? 'Message liked' : 'Message unliked');
  } catch (error: any) {
    sendError(res, 'Failed to toggle like', 500, error);
  }
};

export const updateForum = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can update forums', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await ForumService.updateForum(id, req.body);
    sendSuccess(res, result, 'Forum updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update forum', 500, error);
  }
};

export const deleteForum = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can delete forums', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await ForumService.deleteForum(id);
    sendSuccess(res, null, 'Forum deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete forum', 500, error);
  }
};

export const getForumById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await ForumService.getForumById(id);
    sendSuccess(res, result, 'Forum details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to fetch forum details', 404, error);
  }
};

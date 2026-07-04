import { Response } from 'express';
import { ChatService } from '../services/chat.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const senderId = req.user.id;
    const { receiverId, message } = req.body;

    if (!message) {
      sendError(res, 'Message is required', 400);
      return;
    }

    const result = await ChatService.sendMessage(senderId, receiverId, message);
    sendSuccess(res, result, 'Message sent successfully');
  } catch (error: any) {
    sendError(res, error.message, 500, error);
  }
};

export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId1 = req.user.id;
    const userId2 = req.params.userId;

    const result = await ChatService.getChatHistory(userId1, userId2);
    sendSuccess(res, result, 'Chat history fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch chat history', 500, error);
  }
};

export const getAdminChatList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Unauthorized', 403);
      return;
    }
    const result = await ChatService.getAdminChatList();
    sendSuccess(res, result, 'Admin chat list fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch chat list', 500, error);
  }
};

export const getDoctorChatList = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      sendError(res, 'Unauthorized', 403);
      return;
    }
    const doctorId = req.user.id;
    const result = await ChatService.getDoctorChatList(doctorId);
    sendSuccess(res, result, 'Doctor chat list fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch chat list', 500, error);
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const receiverId = req.user.id;
    const { senderId } = req.body;
    
    if (!senderId) {
      sendError(res, 'senderId is required', 400);
      return;
    }

    await ChatService.markAsRead(receiverId, senderId);
    sendSuccess(res, null, 'Messages marked as read');
  } catch (error: any) {
    sendError(res, 'Failed to mark messages as read', 500, error);
  }
};

export const uploadFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      sendError(res, 'No file uploaded', 400);
      return;
    }

    const fileName = `chat/${Date.now()}-${req.file.originalname}`;
    const { data, error } = await supabase.storage
      .from('chat-attachments')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true
      });

    if (error) {
      console.error('Supabase upload error:', error);
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('chat-attachments')
      .getPublicUrl(fileName);

    sendSuccess(res, {
      fileUrl: publicUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      size: req.file.size
    }, 'File uploaded successfully to Supabase');
  } catch (error: any) {
    sendError(res, 'Failed to upload file to Supabase', 500, error);
  }
};

export const getCSInfo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const csList = await ChatService.getCSList();
    sendSuccess(res, csList, 'CS Info fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch CS info', 500, error);
  }
};

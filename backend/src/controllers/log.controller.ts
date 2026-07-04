import { Response } from 'express';
import { LogService } from '../services/log.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const getAllLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Unauthorized to view activity logs', 403);
      return;
    }
    const result = await LogService.getAllLogs();
    sendSuccess(res, result, 'Activity logs fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch activity logs', 500, error);
  }
};

export const getMyLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await LogService.getUserLogs(userId);
    sendSuccess(res, result, 'Your activity logs fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch your logs', 500, error);
  }
};

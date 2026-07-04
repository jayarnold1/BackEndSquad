import { Response } from 'express';
import { EmergencyService } from '../services/emergency.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const triggerEmergency = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { location } = req.body;
    const result = await EmergencyService.triggerEmergency(userId, location);
    sendSuccess(res, result, 'EMERGENCY TRIGGERED! AMBULANCE DISPATCHED', 201);
  } catch (error: any) {
    sendError(res, 'Failed to trigger emergency', 500, error);
  }
};

export const getAllCalls = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Unauthorized', 403);
      return;
    }
    const result = await EmergencyService.getAllEmergencyCalls();
    sendSuccess(res, result, 'Emergency calls fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch emergency calls', 500, error);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Unauthorized', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const result = await EmergencyService.updateStatus(id, status);
    sendSuccess(res, result, 'Emergency status updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update emergency status', 500, error);
  }
};

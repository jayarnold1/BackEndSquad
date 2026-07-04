import { Response } from 'express';
import { HealthCheckService } from '../services/health-check.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const submitCheckup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await HealthCheckService.performCheckup(userId, req.body);
    sendSuccess(res, result, 'Health checkup completed and saved to records', 201);
  } catch (error: any) {
    sendError(res, 'Failed to process health checkup', 500, error);
  }
};

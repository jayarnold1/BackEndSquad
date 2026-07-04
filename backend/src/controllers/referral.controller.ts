import { Response } from 'express';
import { ReferralService } from '../services/referral.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createReferral = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to issue referrals', 403);
      return;
    }
    const result = await ReferralService.createReferral(req.body);
    sendSuccess(res, result, 'Medical referral issued successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to issue referral', 500, error);
  }
};

export const extendReferral = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to extend referrals', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await ReferralService.extendReferral(id);
    sendSuccess(res, result, 'Referral extended for 30 days');
  } catch (error: any) {
    sendError(res, 'Failed to extend referral', 500, error);
  }
};

export const getUserReferrals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await ReferralService.getUserReferrals(userId);
    sendSuccess(res, result, 'Referrals fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch referrals', 500, error);
  }
};

export const updateReferral = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to update referrals', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await ReferralService.updateReferral(id, req.body);
    sendSuccess(res, result, 'Referral updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update referral', 500, error);
  }
};

export const deleteReferral = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to delete referrals', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await ReferralService.deleteReferral(id);
    sendSuccess(res, null, 'Referral deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete referral', 500, error);
  }
};

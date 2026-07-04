import { Response } from 'express';
import { DonationService } from '../services/donation.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createDonation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await DonationService.createDonation(userId, req.body);
    sendSuccess(res, result, 'Blood donation recorded and points earned!', 201);
  } catch (error: any) {
    sendError(res, 'Failed to record donation', 500, error);
  }
};

export const getUserDonations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await DonationService.getUserDonations(userId);
    sendSuccess(res, result, 'Donation history fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch donation history', 500, error);
  }
};

export const getUserPoints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await DonationService.getUserPoints(userId);
    sendSuccess(res, result, 'User points fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch points', 500, error);
  }
};

export const getAvailableRewards = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await DonationService.getAvailableRewards();
    sendSuccess(res, result, 'Available rewards fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch rewards', 500, error);
  }
};

export const redeemReward = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { rewardId } = req.body;
    const result = await DonationService.redeemReward(userId, parseInt(rewardId));
    sendSuccess(res, result, 'Reward redeemed successfully!');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const updateDonation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await DonationService.updateDonation(id, userId, req.body);
    sendSuccess(res, result, 'Donation updated successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to update donation', 400, error);
  }
};

export const deleteDonation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await DonationService.deleteDonation(id, userId);
    sendSuccess(res, null, 'Donation deleted successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to delete donation', 400, error);
  }
};

export const getUserRedemptions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await DonationService.getUserRedemptions(userId);
    sendSuccess(res, result, 'Redemption history fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch redemption history', 500, error);
  }
};

export const createReward = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can create rewards', 403);
      return;
    }
    const result = await DonationService.createReward(req.body);
    sendSuccess(res, result, 'Reward created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create reward', 500, error);
  }
};

export const updateReward = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can update rewards', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await DonationService.updateReward(id, req.body);
    sendSuccess(res, result, 'Reward updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update reward', 500, error);
  }
};

export const deleteReward = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can delete rewards', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await DonationService.deleteReward(id);
    sendSuccess(res, null, 'Reward deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete reward', 500, error);
  }
};

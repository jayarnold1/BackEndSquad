import { Request, Response } from 'express';
import { ReviewService } from '../services/review.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await ReviewService.createReview(userId, req.body);
    sendSuccess(res, result, 'Review submitted successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to submit review', 500, error);
  }
};

export const getDoctorReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = parseInt(req.params.doctorId);
    const result = await ReviewService.getDoctorReviews(doctorId);
    sendSuccess(res, result, 'Doctor reviews fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch reviews', 500, error);
  }
};

export const updateReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await ReviewService.updateReview(id, userId, req.body);
    sendSuccess(res, result, 'Review updated successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to update review', 400, error);
  }
};

export const deleteReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await ReviewService.deleteReview(id, userId);
    sendSuccess(res, null, 'Review deleted successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to delete review', 400, error);
  }
};

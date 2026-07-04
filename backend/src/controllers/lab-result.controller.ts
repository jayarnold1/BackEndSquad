import { Response } from 'express';
import { LabResultService } from '../services/lab-result.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const addLabResult = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Only Admin or Doctor can add lab results
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to add lab results', 403);
      return;
    }
    const result = await LabResultService.addLabResult(req.body);
    sendSuccess(res, result, 'Lab result added successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to add lab result', 500, error);
  }
};

export const getUserLabResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await LabResultService.getUserLabResults(userId);
    sendSuccess(res, result, 'Lab results fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch lab results', 500, error);
  }
};

export const getLabResultById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const role = req.user.role;
    const result = await LabResultService.getLabResultById(id, userId, role);
    sendSuccess(res, result, 'Lab result details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message, 403, error);
  }
};

export const updateLabResult = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to update lab results', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await LabResultService.updateLabResult(id, req.body);
    sendSuccess(res, result, 'Lab result updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update lab result', 500, error);
  }
};

export const deleteLabResult = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized to delete lab results', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await LabResultService.deleteLabResult(id);
    sendSuccess(res, null, 'Lab result deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete lab result', 500, error);
  }
};

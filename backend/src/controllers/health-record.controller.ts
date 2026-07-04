import { Request, Response } from 'express';
import { HealthRecordService } from '../services/health-record.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await HealthRecordService.createRecord(userId, req.body);
    sendSuccess(res, result, 'Health record created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create health record', 500, error);
  }
};

export const getUserRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await HealthRecordService.getUserRecords(userId);
    sendSuccess(res, result, 'Health records fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch health records', 500, error);
  }
};

export const getRecordById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const role = req.user.role;
    const result = await HealthRecordService.getRecordById(id, userId, role);
    sendSuccess(res, result, 'Health record details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message, 403, error);
  }
};

export const getPersonalizedTips = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await HealthRecordService.getPersonalizedTips(userId);
    sendSuccess(res, result, 'Personalized health tips fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch personalized tips', 500, error);
  }
};

export const updateRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await HealthRecordService.updateRecord(id, userId, req.body);
    sendSuccess(res, result, 'Health record updated successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to update health record', 400, error);
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await HealthRecordService.deleteRecord(id, userId);
    sendSuccess(res, null, 'Health record deleted successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to delete health record', 400, error);
  }
};

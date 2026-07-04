import { Request, Response } from 'express';
import { HospitalService } from '../services/hospital.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const getAllHospitals = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await HospitalService.getAllHospitals();
    sendSuccess(res, result, 'Hospitals and stocks fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch hospitals', 500, error);
  }
};

export const getHospitalStocks = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await HospitalService.getHospitalStocks(id);
    if (!result) {
      sendError(res, 'Hospital not found', 404);
      return;
    }
    sendSuccess(res, result, 'Hospital stocks fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch hospital stocks', 500, error);
  }
};

export const getHospitalById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await HospitalService.getHospitalById(id);
    if (!result) {
      sendError(res, 'Hospital not found', 404);
      return;
    }
    sendSuccess(res, result, 'Hospital details fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch hospital details', 500, error);
  }
};

export const getMedicinesByHospital = async (req: Request, res: Response): Promise<void> => {
  try {
    const hospitalId = parseInt(req.params.id);
    const result = await HospitalService.getMedicinesByHospital(hospitalId);
    sendSuccess(res, result, 'Medicines fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch medicines', 500, error);
  }
};

export const getEquipmentByHospital = async (req: Request, res: Response): Promise<void> => {
  try {
    const hospitalId = parseInt(req.params.id);
    const result = await HospitalService.getEquipmentByHospital(hospitalId);
    sendSuccess(res, result, 'Medical equipment fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch medical equipment', 500, error);
  }
};

export const createHospital = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can create hospitals', 403);
      return;
    }
    const result = await HospitalService.createHospital(req.body);
    sendSuccess(res, result, 'Hospital created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create hospital', 500, error);
  }
};

export const updateHospital = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can update hospitals', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await HospitalService.updateHospital(id, req.body);
    sendSuccess(res, result, 'Hospital updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update hospital', 500, error);
  }
};

export const deleteHospital = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can delete hospitals', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await HospitalService.deleteHospital(id);
    sendSuccess(res, null, 'Hospital deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete hospital', 500, error);
  }
};

import { Response } from 'express';
import { PrescriptionService } from '../services/prescription.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

export const createPrescription = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'DOCTOR') {
      sendError(res, 'Only doctors can issue prescriptions', 403);
      return;
    }

    const doctor = await prisma.doctor.findFirst({
      where: { email: req.user.email }
    });

    if (!doctor) {
      sendError(res, 'Doctor profile not found', 404);
      return;
    }

    const result = await PrescriptionService.createPrescription(doctor.id, req.body);
    sendSuccess(res, result, 'E-Prescription issued successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to issue prescription', 500, error);
  }
};

export const getUserPrescriptions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await PrescriptionService.getUserPrescriptions(userId);
    sendSuccess(res, result, 'Prescriptions fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch prescriptions', 500, error);
  }
};

export const redeemPrescription = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await PrescriptionService.redeemPrescription(id);
    sendSuccess(res, result, 'Prescription marked as redeemed');
  } catch (error: any) {
    sendError(res, 'Failed to redeem prescription', 500, error);
  }
};

export const updatePrescription = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      sendError(res, 'Only doctors or admins can update prescriptions', 403);
      return;
    }
    const id = parseInt(req.params.id);
    const result = await PrescriptionService.updatePrescription(id, req.body);
    sendSuccess(res, result, 'Prescription updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update prescription', 500, error);
  }
};

export const deletePrescription = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'DOCTOR' && req.user.role !== 'ADMIN') {
      sendError(res, 'Only doctors or admins can delete prescriptions', 403);
      return;
    }
    const id = parseInt(req.params.id);
    await PrescriptionService.deletePrescription(id);
    sendSuccess(res, null, 'Prescription deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete prescription', 500, error);
  }
};

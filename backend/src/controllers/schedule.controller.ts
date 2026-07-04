import { Request, Response } from 'express';
import { ScheduleService } from '../services/schedule.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

export const addSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role === 'USER') {
      sendError(res, 'Unauthorized', 403);
      return;
    }

    let doctorId: number;

    if (req.user.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findFirst({ where: { email: req.user.email } });
      if (!doctor) {
        sendError(res, 'Doctor profile not found', 404);
        return;
      }
      doctorId = doctor.id;
    } else {
      if (!req.body.doctorId) {
        sendError(res, 'doctorId is required in request body', 400);
        return;
      }
      doctorId = parseInt(req.body.doctorId);
    }

    if (isNaN(doctorId)) {
      sendError(res, 'Invalid doctorId provided', 400);
      return;
    }

    const result = await ScheduleService.addSchedule(doctorId, req.body);
    sendSuccess(res, result, 'Schedule slot added successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to add schedule', 500, error);
  }
};

export const getDoctorSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = parseInt(req.params.doctorId);
    const result = await ScheduleService.getDoctorSchedules(doctorId);
    sendSuccess(res, result, 'Doctor schedules fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch schedules', 500, error);
  }
};

export const deleteSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    await ScheduleService.deleteSchedule(id);
    sendSuccess(res, null, 'Schedule slot deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete schedule', 500, error);
  }
};

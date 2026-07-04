import { Response } from 'express';
import { AppointmentService } from '../services/appointment.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const createAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await AppointmentService.createAppointment(userId, req.body);
    sendSuccess(res, result, 'Appointment created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create appointment', 500, error);
  }
};

export const getUserAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await AppointmentService.getUserAppointments(userId);
    sendSuccess(res, result, 'Appointments fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch appointments', 500, error);
  }
};

export const getAppointmentById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await AppointmentService.getAppointmentById(id, userId);
    sendSuccess(res, result, 'Appointment details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message, 403, error);
  }
};

export const updateAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await AppointmentService.updateAppointment(id, userId, req.body);
    sendSuccess(res, result, 'Appointment updated successfully');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await AppointmentService.cancelAppointment(id, userId);
    sendSuccess(res, result, 'Appointment cancelled successfully');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const deleteAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    await AppointmentService.deleteAppointment(id, userId);
    sendSuccess(res, null, 'Appointment deleted successfully');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const getCalendarLink = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await AppointmentService.generateCalendarLinks(id, userId);
    sendSuccess(res, result, 'Calendar link generated successfully');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};
export const getDoctorAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await AppointmentService.getDoctorAppointments(userId);
    sendSuccess(res, result, 'Doctor appointments fetched successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to fetch doctor appointments', 500, error);
  }
};

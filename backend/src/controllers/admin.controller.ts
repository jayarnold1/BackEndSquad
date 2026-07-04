import { Request, Response } from 'express';
import { AdminService } from '../services/admin.service';
import { sendSuccess, sendError } from '../lib/response';

// ===== DASHBOARD =====
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getDashboardStats();
    sendSuccess(res, result, 'Dashboard stats fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch dashboard stats', 500, error);
  }
};

// ===== INVENTORY =====
export const updateMedicineStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id, stock } = req.body;
    const result = await AdminService.updateMedicineStock(parseInt(id), parseInt(stock));
    sendSuccess(res, result, 'Medicine stock updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update medicine stock', 500, error);
  }
};

export const updateEquipmentStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id, stock } = req.body;
    const result = await AdminService.updateEquipmentStock(parseInt(id), parseInt(stock));
    sendSuccess(res, result, 'Equipment stock updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update equipment stock', 500, error);
  }
};

export const updateBloodStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hospitalId, bloodType, stock } = req.body;
    const result = await AdminService.updateBloodStock(parseInt(hospitalId), bloodType, parseInt(stock));
    sendSuccess(res, result, 'Blood stock updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update blood stock', 500, error);
  }
};

export const addMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.addMedicine(req.body);
    sendSuccess(res, result, 'Medicine added successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to add medicine', 500, error);
  }
};

export const addEquipment = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.addEquipment(req.body);
    sendSuccess(res, result, 'Equipment added successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to add equipment', 500, error);
  }
};

// ===== DOCTORS =====
export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getDoctors();
    sendSuccess(res, result, 'Doctors fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch doctors', 500, error);
  }
};

export const updateDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await AdminService.updateDoctor(id, req.body);
    sendSuccess(res, result, 'Doctor updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update doctor', 500, error);
  }
};

export const deleteDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    await AdminService.deleteDoctor(id);
    sendSuccess(res, null, 'Doctor deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete doctor', 500, error);
  }
};

// ===== USERS =====
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getUsers();
    sendSuccess(res, result, 'Users fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch users', 500, error);
  }
};

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const result = await AdminService.updateUserRole(id, role);
    sendSuccess(res, result, 'User role updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update user role', 500, error);
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await AdminService.deleteUser(id);
    sendSuccess(res, null, 'User deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete user', 500, error);
  }
};

// ===== NOTIFICATIONS =====
export const sendNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, title, message, link, type = 'admin' } = req.body;
    if (!userId || !title || !message) {
      sendError(res, 'userId, title, and message are required', 400);
      return;
    }
    const result = await AdminService.sendNotification({ userId, title, message, link, type });
    sendSuccess(res, result, 'Notification sent successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to send notification', 500, error);
  }
};

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getNotifications();
    sendSuccess(res, result, 'Notifications fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch notifications', 500, error);
  }
};

// ===== HEALTH TIPS =====
export const getHealthTips = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getHealthTips();
    sendSuccess(res, result, 'Health tips fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch health tips', 500, error);
  }
};

export const createHealthTip = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.createHealthTip(req.body);
    sendSuccess(res, result, 'Health tip created successfully', 201);
  } catch (error: any) {
    sendError(res, 'Failed to create health tip', 500, error);
  }
};

export const updateHealthTip = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await AdminService.updateHealthTip(id, req.body);
    sendSuccess(res, result, 'Health tip updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update health tip', 500, error);
  }
};

export const deleteHealthTip = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    await AdminService.deleteHealthTip(id);
    sendSuccess(res, null, 'Health tip deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete health tip', 500, error);
  }
};

// ===== SCHEDULES =====
export const getDoctorSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getDoctorSchedules();
    sendSuccess(res, result, 'Doctor schedules fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch doctor schedules', 500, error);
  }
};

// ===== APPOINTMENTS =====
export const getAllAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AdminService.getAllAppointments();
    sendSuccess(res, result, 'Appointments fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch appointments', 500, error);
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await AdminService.updateAppointmentStatus(id, status);
    sendSuccess(res, result, 'Appointment status updated successfully');
  } catch (error: any) {
    sendError(res, 'Failed to update appointment status', 500, error);
  }
};

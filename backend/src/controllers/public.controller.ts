import { Request, Response } from 'express';
import { PublicService } from '../services/public.service';
import { sendSuccess, sendError } from '../lib/response';

export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const specialty = req.query.specialty as string;
    const search = req.query.search as string;
    const result = await PublicService.getDoctors(specialty, search);
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch doctors', 500, error);
  }
};

export const getDoctorById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const result = await PublicService.getDoctorById(id);
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, error.message, 404, error);
  }
};

export const getMedicines = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await PublicService.getMedicines();
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch medicines', 500, error);
  }
};

export const getEquipment = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await PublicService.getEquipment();
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch equipment', 500, error);
  }
};

export const getBloodStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await PublicService.getBloodStock();
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch blood stock', 500, error);
  }
};

export const getHealthTips = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await PublicService.getHealthTips();
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch health tips', 500, error);
  }
};

export const getAirQuality = async (req: Request, res: Response): Promise<void> => {
  try {
    const { provinceId, districtId } = req.query;
    
    if (!provinceId || !districtId) {
      sendError(res, 'provinceId and districtId are required', 400);
      return;
    }

    const result = await PublicService.getWeatherData(provinceId as string, districtId as string);
    sendSuccess(res, result, 'Weather data fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch weather data', 500, error);
  }
};

export const getProvinces = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await PublicService.getProvinces();
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch provinces', 500, error);
  }
};

export const getDistricts = async (req: Request, res: Response): Promise<void> => {
  try {
    const provinceId = req.query.provinceId as string;
    const result = await PublicService.getDistricts(provinceId);
    sendSuccess(res, result);
  } catch (error: any) {
    sendError(res, 'Failed to fetch districts', 500, error);
  }
};

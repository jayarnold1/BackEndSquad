import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { sendSuccess, sendError } from '../lib/response';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await AuthService.register(req.body);
    sendSuccess(res, result, 'Registrasi berhasil', 201);
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      sendError(res, 'Email dan password wajib diisi', 400);
      return;
    }
    const result = await AuthService.login(email, password);
    sendSuccess(res, result, 'Login berhasil');
  } catch (error: any) {
    sendError(res, error.message, 401, error);
  }
};

export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      sendError(res, 'ID Token wajib diisi', 400);
      return;
    }
    const result = await AuthService.googleLogin(idToken);
    sendSuccess(res, result, 'Login Google berhasil');
  } catch (error: any) {
    sendError(res, error.message, 401, error);
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      sendError(res, 'Email wajib diisi', 400);
      return;
    }
    const result = await AuthService.forgotPassword(email);
    sendSuccess(res, result, 'Token reset berhasil dikirim');
  } catch (error: any) {
    sendError(res, error.message, 404, error);
  }
};

export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp, type } = req.body; // type: 'VERIFY', 'LOGIN', 'RESET'
    if (!email || !otp || !type) {
      sendError(res, 'Email, OTP, dan tipe verifikasi wajib diisi', 400);
      return;
    }
    const result = await AuthService.verifyOTP(email, otp, type);
    sendSuccess(res, result, 'Verifikasi OTP berhasil');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    let { otp, newPassword } = req.body;
    
    if (!otp || !newPassword) {
      sendError(res, 'OTP dan password baru wajib diisi', 400);
      return;
    }

    const result = await AuthService.resetPassword(String(otp), newPassword);
    sendSuccess(res, result, 'Password berhasil diperbarui');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const getProfile = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await AuthService.getProfile(userId);
    sendSuccess(res, result, 'Profil berhasil diambil');
  } catch (error: any) {
    sendError(res, error.message, 404, error);
  }
};

export const updateProfile = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await AuthService.updateProfile(userId, req.body);
    sendSuccess(res, result, 'Profil berhasil diperbarui');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const deleteAccount = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    await AuthService.deleteAccount(userId);
    sendSuccess(res, null, 'Akun berhasil dihapus');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

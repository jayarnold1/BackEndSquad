import { Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const processPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const { orderId, paymentMethod } = req.body;
    
    if (!orderId || !paymentMethod) {
      sendError(res, 'orderId and paymentMethod are required', 400);
      return;
    }

    const result = await PaymentService.processPayment(userId, parseInt(orderId), paymentMethod);
    sendSuccess(res, result, 'Payment processed successfully', 201);
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const getMyTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await PaymentService.getUserTransactions(userId);
    sendSuccess(res, result, 'Transactions fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch transactions', 500, error);
  }
};

export const getTransactionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await PaymentService.getTransactionById(id, userId);
    sendSuccess(res, result, 'Transaction details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to fetch transaction details', 400, error);
  }
};

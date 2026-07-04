import { Response } from 'express';
import { OrderService } from '../services/order.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const checkout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await OrderService.checkout(userId, req.body);
    sendSuccess(res, result, 'Order placed successfully', 201);
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await OrderService.getUserOrders(userId);
    sendSuccess(res, result, 'Orders fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch orders', 500, error);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can update order status', 403);
      return;
    }
    const orderId = parseInt(req.params.id);
    const { status } = req.body;
    const result = await OrderService.updateOrderStatus(orderId, status);
    sendSuccess(res, result, 'Order status updated');
  } catch (error: any) {
    sendError(res, 'Failed to update order status', 500, error);
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orderId = parseInt(req.params.id);
    const userId = req.user.id;
    const result = await OrderService.cancelOrder(orderId, userId);
    sendSuccess(res, result, 'Order cancelled successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to cancel order', 400, error);
  }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orderId = parseInt(req.params.id);
    const userId = req.user.id;
    const role = req.user.role;
    const result = await OrderService.getOrderById(orderId, userId, role);
    sendSuccess(res, result, 'Order details fetched successfully');
  } catch (error: any) {
    sendError(res, error.message || 'Failed to fetch order details', 404, error);
  }
};

export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can view all orders', 403);
      return;
    }
    const result = await OrderService.getAllOrders();
    sendSuccess(res, result, 'All orders fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch all orders', 500, error);
  }
};

export const deleteOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user.role !== 'ADMIN') {
      sendError(res, 'Only admin can delete orders', 403);
      return;
    }
    const orderId = parseInt(req.params.id);
    await OrderService.deleteOrder(orderId);
    sendSuccess(res, null, 'Order deleted successfully');
  } catch (error: any) {
    sendError(res, 'Failed to delete order', 500, error);
  }
};

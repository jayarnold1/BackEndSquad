import { Response } from 'express';
import { CartService } from '../services/cart.service';
import { sendSuccess, sendError } from '../lib/response';
import { AuthRequest } from '../middleware/auth';

export const addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await CartService.addToCart(userId, req.body);
    sendSuccess(res, result, 'Item added to cart');
  } catch (error: any) {
    sendError(res, 'Failed to add to cart', 500, error);
  }
};

export const getCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const result = await CartService.getCart(userId);
    sendSuccess(res, result, 'Cart fetched successfully');
  } catch (error: any) {
    sendError(res, 'Failed to fetch cart', 500, error);
  }
};

export const updateQuantity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const id = parseInt(req.params.id);
    const { quantity } = req.body;

    if (isNaN(id)) {
      sendError(res, 'Invalid cart item ID', 400);
      return;
    }

    const result = await CartService.updateQuantity(id, userId, quantity);
    sendSuccess(res, result, 'Cart updated successfully');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      sendError(res, 'Invalid cart item ID', 400);
      return;
    }

    await CartService.removeFromCart(id, userId);
    sendSuccess(res, null, 'Item removed from cart');
  } catch (error: any) {
    sendError(res, error.message, 400, error);
  }
};

export const clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;
    await CartService.clearCart(userId);
    sendSuccess(res, null, 'Cart cleared successfully');
  } catch (error: any) {
    sendError(res, 'Failed to clear cart', 500, error);
  }
};

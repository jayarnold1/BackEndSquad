import { prisma } from '../lib/prisma';

export class CartService {
  static async addToCart(userId: string, data: any) {
    const { itemType, itemId, quantity } = data;

    // Check if item exists in cart, then update quantity
    const existingItem = await prisma.cartItem.findFirst({
      where: { userId, itemType, itemId }
    });

    if (existingItem) {
      return await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + (quantity || 1) }
      });
    }

    return await prisma.cartItem.create({
      data: {
        userId,
        itemType,
        itemId,
        quantity: quantity || 1
      }
    });
  }

  static async getCart(userId: string) {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // Manually join with medicines or equipment because polymorphism
    const detailedItems = await Promise.all(cartItems.map(async (item) => {
      let details: any = null;
      if (item.itemType === 'medicine') {
        details = await prisma.medicine.findUnique({ where: { id: item.itemId } });
      } else {
        details = await prisma.medicalEquipment.findUnique({ where: { id: item.itemId } });
      }
      return { ...item, details };
    }));

    return detailedItems;
  }

  static async updateQuantity(id: number, userId: string, quantity: number) {
    const item = await prisma.cartItem.findUnique({ where: { id } });
    if (!item || item.userId !== userId) throw new Error('Item not found');
    
    if (quantity <= 0) {
      return await prisma.cartItem.delete({ where: { id } });
    }

    return await prisma.cartItem.update({
      where: { id },
      data: { quantity }
    });
  }

  static async removeFromCart(id: number, userId: string) {
    const item = await prisma.cartItem.findUnique({ where: { id } });
    if (!item || item.userId !== userId) throw new Error('Item not found');

    return await prisma.cartItem.delete({ where: { id } });
  }

  static async clearCart(userId: string) {
    return await prisma.cartItem.deleteMany({ where: { userId } });
  }
}

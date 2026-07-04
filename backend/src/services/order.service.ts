import { prisma } from '../lib/prisma';
import { OrderStatus } from '../generated/prisma';

export class OrderService {
  static async checkout(userId: string, data: any) {
    const { deliveryMethod, deliveryAddress, paymentMethod } = data;

    // 1. Get cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId }
    });

    if (cartItems.length === 0) throw new Error('Cart is empty');

    // 2. Calculate total amount and prepare items
    let totalAmount = 0;
    const orderItemsData: any[] = [];

    for (const item of cartItems) {
      let price = 0;
      if (item.itemType === 'medicine') {
        const medicine = await prisma.medicine.findUnique({ where: { id: item.itemId } });
        price = medicine?.price || 0;
      } else {
        const equipment = await prisma.medicalEquipment.findUnique({ where: { id: item.itemId } });
        price = equipment?.price || 0;
      }

      totalAmount += price * item.quantity;
      orderItemsData.push({
        itemId: item.itemId,
        itemType: item.itemType,
        quantity: item.quantity,
        price: price
      });
    }

    // 3. Create order, reduce stock, and clear cart in a transaction
    return await prisma.$transaction(async (tx) => {
      // Check and reduce stock for each item
      for (const item of orderItemsData) {
        if (item.itemType === 'medicine') {
          const medicine = await tx.medicine.findUnique({ where: { id: item.itemId } });
          if (!medicine || medicine.stock < item.quantity) {
            throw new Error(`Stok obat ${medicine?.name || 'tidak diketahui'} tidak mencukupi`);
          }
          await tx.medicine.update({
            where: { id: item.itemId },
            data: { stock: { decrement: item.quantity } }
          });
        } else {
          const equipment = await tx.medicalEquipment.findUnique({ where: { id: item.itemId } });
          if (!equipment || equipment.stock < item.quantity) {
            throw new Error(`Stok alat ${equipment?.name || 'tidak diketahui'} tidak mencukupi`);
          }
          await tx.medicalEquipment.update({
            where: { id: item.itemId },
            data: { stock: { decrement: item.quantity } }
          });
        }
      }

      const order = await tx.order.create({
        data: {
          userId,
          totalAmount,
          deliveryMethod,
          deliveryAddress,
          paymentMethod,
          status: 'PENDING',
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      // Clear user's cart
      await tx.cartItem.deleteMany({
        where: { userId }
      });

      return order;
    });
  }

  static async getUserOrders(userId: string) {
    return await prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateOrderStatus(orderId: number, status: OrderStatus) {
    return await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });
  }

  static async cancelOrder(orderId: number, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) throw new Error('Order not found');
    if (order.userId !== userId) throw new Error('Access denied');
    if (order.status !== OrderStatus.PENDING) {
      throw new Error('Hanya pesanan dengan status PENDING yang dapat dibatalkan');
    }

    return await prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED }
    });
  }

  static async getOrderById(orderId: number, userId: string, role: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { 
        items: true,
        user: { select: { fullName: true, email: true, phone: true } }
      }
    });

    if (!order) throw new Error('Order not found');
    
    if (order.userId !== userId && role !== 'ADMIN') throw new Error('Access denied');

    return order;
  }

  static async getAllOrders() {
    return await prisma.order.findMany({
      include: { 
        items: true,
        user: { select: { fullName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async deleteOrder(id: number) {
    return await prisma.order.delete({
      where: { id }
    });
  }
}

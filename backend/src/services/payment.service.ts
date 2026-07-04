import { prisma } from '../lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export class PaymentService {
  static async processPayment(userId: string, orderId: number, paymentMethod: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) throw new Error('Order not found');
    if (order.status !== 'PENDING') throw new Error('Order is already processed or cancelled');

    const referenceId = `PAY-${uuidv4().substring(0, 8).toUpperCase()}`;

    // Simulasi logic untuk QRIS
    let paymentData: any = {
      referenceId,
      amount: order.totalAmount,
      status: 'SUCCESS'
    };

    if (paymentMethod === 'QRIS') {
      paymentData.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${referenceId}`;
    }

    // 1. Create Transaction record
    // 2. Update Order status
    // 3. Perform in a transaction
    return await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          orderId,
          userId,
          amount: order.totalAmount,
          paymentMethod,
          referenceId,
          status: 'SUCCESS'
        }
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: 'PROCESSING' }
      });

      // 4. Add points to user (1 point per 1000 IDR)
      const earnedPoints = Math.floor(Number(order.totalAmount) / 1000);
      if (earnedPoints > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { points: { increment: earnedPoints } }
        });
      }

      return {
        transaction,
        ...paymentData
      };
    });
  }

  static async getUserTransactions(userId: string) {
    return await prisma.transaction.findMany({
      where: { userId },
      include: { order: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getTransactionById(id: number, userId: string) {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        order: {
          include: { items: true }
        }
      }
    });

    if (!transaction) throw new Error('Transaction not found');
    if (transaction.userId !== userId) throw new Error('Access denied');

    return transaction;
  }
}

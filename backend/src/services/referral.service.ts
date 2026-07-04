import { prisma } from '../lib/prisma';

export class ReferralService {
  static async createReferral(data: any) {
    const { userId, referredToDoctor, specialistType, reason, urgency } = data;
    
    // Default expiry 30 days from now
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);

    return await prisma.referral.create({
      data: {
        userId,
        referredToDoctor,
        specialistType,
        reason,
        urgency,
        expiryDate,
        status: 'ACTIVE'
      },
      include: {
        user: { select: { fullName: true } },
        doctor: { select: { name: true, specialty: true } }
      }
    });
  }

  static async extendReferral(id: number) {
    const referral = await prisma.referral.findUnique({ where: { id } });
    if (!referral) throw new Error('Referral not found');

    // Extend for another 30 days
    const newExpiry = new Date(referral.expiryDate);
    newExpiry.setDate(newExpiry.getDate() + 30);

    return await prisma.referral.update({
      where: { id },
      data: {
        expiryDate: newExpiry,
        status: 'EXTENDED'
      }
    });
  }

  static async getUserReferrals(userId: string) {
    return await prisma.referral.findMany({
      where: { userId },
      include: {
        doctor: { select: { name: true, specialty: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateReferral(id: number, data: any) {
    return await prisma.referral.update({
      where: { id },
      data
    });
  }

  static async deleteReferral(id: number) {
    return await prisma.referral.delete({
      where: { id }
    });
  }
}

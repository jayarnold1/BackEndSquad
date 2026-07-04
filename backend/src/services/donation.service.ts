import { prisma } from '../lib/prisma';

export class DonationService {
  static async createDonation(userId: string, data: any) {
    const { bloodType, location, hospitalId } = data;
    const pointsToEarn = 50; // Poin per donasi

    // 1. Catat transaksi donasi
    const donation = await prisma.bloodDonation.create({
      data: {
        userId,
        bloodType,
        location,
        pointsEarned: pointsToEarn,
        status: 'completed'
      }
    });

    // 2. Tambah poin ke User
    await prisma.user.update({
      where: { id: userId },
      data: {
        points: { increment: pointsToEarn }
      }
    });

    // 3. Update stok darah (opsional tapi bagus)
    if (bloodType && hospitalId) {
      await prisma.bloodStock.upsert({
        where: { 
          hospitalId_bloodType: {
            hospitalId: Number(hospitalId),
            bloodType
          }
        },
        update: { stock: { increment: 1 } },
        create: { 
          hospitalId: Number(hospitalId),
          bloodType, 
          stock: 1 
        }
      });
    }

    return donation;
  }

  static async getUserDonations(userId: string) {
    return await prisma.bloodDonation.findMany({
      where: { userId },
      orderBy: { donationDate: 'desc' }
    });
  }

  static async getUserPoints(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { points: true, fullName: true }
    });
    return user;
  }

  static async getAvailableRewards() {
    return await prisma.reward.findMany({
      where: { stock: { gt: 0 } }
    });
  }

  static async redeemReward(userId: string, rewardId: number) {
    const reward = await prisma.reward.findUnique({
      where: { id: rewardId }
    });

    if (!reward || reward.stock <= 0) throw new Error('Reward not available or out of stock');

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.points < reward.pointsCost) throw new Error('Insufficient points');

    // Atomic transaction
    return await prisma.$transaction(async (tx) => {
      // 1. Deduct points
      await tx.user.update({
        where: { id: userId },
        data: { points: { decrement: reward.pointsCost } }
      });

      // 2. Reduce reward stock
      await tx.reward.update({
        where: { id: rewardId },
        data: { stock: { decrement: 1 } }
      });

      // 3. Create redemption record
      return await tx.redemption.create({
        data: {
          userId,
          rewardId,
          pointsSpent: reward.pointsCost,
          status: 'completed'
        },
        include: { reward: true }
      });
    });
  }

  static async updateDonation(id: number, userId: string, data: any) {
    const donation = await prisma.bloodDonation.findUnique({ where: { id } });

    if (!donation) throw new Error('Donation record not found');
    if (donation.userId !== userId) throw new Error('Access denied');

    const { bloodType, location, status } = data;

    return await prisma.bloodDonation.update({
      where: { id },
      data: {
        bloodType,
        location,
        status
      }
    });
  }

  static async deleteDonation(id: number, userId: string) {
    const donation = await prisma.bloodDonation.findUnique({ where: { id } });

    if (!donation) throw new Error('Donation record not found');
    if (donation.userId !== userId) throw new Error('Access denied');

    return await prisma.bloodDonation.delete({
      where: { id }
    });
  }

  static async getUserRedemptions(userId: string) {
    return await prisma.redemption.findMany({
      where: { userId },
      include: { reward: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async createReward(data: any) {
    return await prisma.reward.create({
      data: {
        name: data.name,
        description: data.description,
        pointsCost: Number(data.pointsCost),
        stock: Number(data.stock),
        image: data.image
      }
    });
  }

  static async updateReward(id: number, data: any) {
    return await prisma.reward.update({
      where: { id },
      data: {
        ...data,
        pointsCost: data.pointsCost ? Number(data.pointsCost) : undefined,
        stock: data.stock ? Number(data.stock) : undefined
      }
    });
  }

  static async deleteReward(id: number) {
    return await prisma.reward.delete({
      where: { id }
    });
  }
}

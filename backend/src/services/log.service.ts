import { prisma } from '../lib/prisma';

export class LogService {
  static async recordLog(userId: string, action: string, details?: string, ipAddress?: string) {
    return await prisma.activityLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress
      }
    });
  }

  static async getAllLogs() {
    return await prisma.activityLog.findMany({
      include: {
        user: { select: { fullName: true, email: true, role: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 100 // Ambil 100 log terbaru saja agar tidak berat
    });
  }

  static async getUserLogs(userId: string) {
    return await prisma.activityLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }
}

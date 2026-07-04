import { prisma } from '../lib/prisma';

export class EmergencyService {
  static async triggerEmergency(userId: string, location?: string) {
    // 1. Catat kejadian darurat ke database
    const emergency = await prisma.emergencyCall.create({
      data: {
        userId,
        location,
        status: 'PENDING'
      },
      include: {
        user: { select: { fullName: true, phone: true } }
      }
    });

    // 2. Berikan data Call Center yang harus dihubungi
    return {
      emergencyRecord: emergency,
      callCenter: {
        ambulance: "119",
        hospitalDirect: "021-1234-5678",
        message: "Ambulans sedang diproses ke lokasi Anda. Silakan tekan nomor di atas untuk bicara langsung."
      }
    };
  }

  static async getAllEmergencyCalls() {
    return await prisma.emergencyCall.findMany({
      include: {
        user: { select: { fullName: true, phone: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateStatus(id: number, status: string) {
    return await prisma.emergencyCall.update({
      where: { id },
      data: { status }
    });
  }
}

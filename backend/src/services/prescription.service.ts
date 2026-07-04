import { prisma } from '../lib/prisma';

export class PrescriptionService {
  static async createPrescription(doctorId: number, data: any) {
    const { userId, medication, dosage, instructions } = data;

    return await prisma.prescription.create({
      data: {
        userId,
        doctorId,
        medication,
        dosage,
        instructions,
        status: 'active'
      },
      include: {
        doctor: { select: { name: true, specialty: true } },
        user: { select: { fullName: true } }
      }
    });
  }

  static async getUserPrescriptions(userId: string) {
    return await prisma.prescription.findMany({
      where: { userId },
      include: {
        doctor: { select: { name: true, specialty: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getDoctorPrescriptions(doctorId: number) {
    return await prisma.prescription.findMany({
      where: { doctorId },
      include: {
        user: { select: { fullName: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async redeemPrescription(id: number) {
    return await prisma.prescription.update({
      where: { id },
      data: { status: 'redeemed' }
    });
  }

  static async updatePrescription(id: number, data: any) {
    return await prisma.prescription.update({
      where: { id },
      data
    });
  }

  static async deletePrescription(id: number) {
    return await prisma.prescription.delete({
      where: { id }
    });
  }
}

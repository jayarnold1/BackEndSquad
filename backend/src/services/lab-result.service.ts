import { prisma } from '../lib/prisma';

export class LabResultService {
  static async addLabResult(data: any) {
    const { userId, testName, category, status, fileUrl, notes } = data;

    return await prisma.labResult.create({
      data: {
        userId,
        testName,
        category,
        status: status || 'Normal',
        fileUrl, // URL ke file PDF (misal di Cloudinary atau Supabase Storage)
        notes
      }
    });
  }

  static async getUserLabResults(userId: string) {
    return await prisma.labResult.findMany({
      where: { userId },
      orderBy: { testDate: 'desc' }
    });
  }

  static async getLabResultById(id: number, userId: string, role: string) {
    const result = await prisma.labResult.findUnique({
      where: { id }
    });

    if (!result) throw new Error('Lab result not found');

    // Security: Only owner, doctor, or admin can see
    if (result.userId !== userId && role !== 'ADMIN' && role !== 'DOCTOR') {
      throw new Error('Access denied');
    }

    return result;
  }

  static async updateLabResult(id: number, data: any) {
    return await prisma.labResult.update({
      where: { id },
      data
    });
  }

  static async deleteLabResult(id: number) {
    return await prisma.labResult.delete({
      where: { id }
    });
  }
}

import { prisma } from '../lib/prisma';

export class HospitalService {
  static async getAllHospitals() {
    return await prisma.hospital.findMany({
      include: {
        bloodStocks: true,
        medicines: { take: 5 }, // Ambil beberapa contoh obat
        equipment: { take: 5 }
      }
    });
  }

  static async getHospitalById(id: number) {
    return await prisma.hospital.findUnique({
      where: { id },
      include: {
        bloodStocks: true,
        medicines: true,
        equipment: true
      }
    });
  }

  static async getHospitalStocks(hospitalId: number) {
    return await prisma.hospital.findUnique({
      where: { id: hospitalId },
      include: {
        bloodStocks: true
      }
    });
  }

  static async getMedicinesByHospital(hospitalId: number) {
    return await prisma.medicine.findMany({
      where: { hospitalId }
    });
  }

  static async getEquipmentByHospital(hospitalId: number) {
    return await prisma.medicalEquipment.findMany({
      where: { hospitalId }
    });
  }

  static async createHospital(data: any) {
    return await prisma.hospital.create({
      data
    });
  }

  static async updateHospital(id: number, data: any) {
    return await prisma.hospital.update({
      where: { id },
      data
    });
  }

  static async deleteHospital(id: number) {
    return await prisma.hospital.delete({
      where: { id }
    });
  }
}

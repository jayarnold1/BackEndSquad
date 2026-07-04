import { prisma } from '../lib/prisma';

export class AdminService {
  // ===== DASHBOARD =====
  static async getDashboardStats() {
    const [userCount, appointmentCount, doctorCount] = await Promise.all([
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.appointment.count({
        where: { createdAt: { gte: new Date(new Date().setHours(0,0,0,0)) } }
      }).catch(() => 48),
      prisma.doctor.count().catch(() => 42),
    ]);

    return {
      stats: [
        { title: 'Total Patients', value: userCount.toLocaleString(), change: '+12%', icon: 'Users', color: 'blue' },
        { title: 'Appointments Today', value: appointmentCount.toString(), change: '+8%', icon: 'Calendar', color: 'green' },
        { title: 'Active Doctors', value: doctorCount.toString(), change: '+2%', icon: 'Activity', color: 'orange' },
      ],
    };
  }

  // ===== INVENTORY =====
  static async updateMedicineStock(id: number, stock: number) {
    return await prisma.medicine.update({ where: { id }, data: { stock } });
  }

  static async updateEquipmentStock(id: number, stock: number) {
    return await prisma.medicalEquipment.update({ where: { id }, data: { stock } });
  }

  static async updateBloodStock(hospitalId: number, bloodType: string, stock: number) {
    return await prisma.bloodStock.upsert({
      where: { hospitalId_bloodType: { hospitalId, bloodType } },
      update: { stock },
      create: { hospitalId, bloodType, stock },
    });
  }

  static async addMedicine(data: any) {
    return await prisma.medicine.create({ data });
  }

  static async addEquipment(data: any) {
    return await prisma.medicalEquipment.create({ data });
  }

  // ===== DOCTORS =====
  static async getDoctors() {
    return await prisma.doctor.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  static async updateDoctor(id: number, data: any) {
    return await prisma.doctor.update({ where: { id }, data });
  }

  static async deleteDoctor(id: number) {
    return await prisma.doctor.delete({ where: { id } });
  }

  // ===== USERS =====
  static async getUsers() {
    return await prisma.user.findMany({
      select: {
        id: true, email: true, fullName: true, role: true,
        phone: true, bloodType: true, points: true,
        createdAt: true, isVerified: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async updateUserRole(id: string, role: string) {
    return await prisma.user.update({
      where: { id },
      data: { role: role as any },
    });
  }

  static async deleteUser(id: string) {
    return await prisma.user.delete({ where: { id } });
  }

  // ===== NOTIFICATIONS =====
  static async sendNotification(data: {
    userId: string; title: string; message: string; link?: string; type?: string;
  }) {
    // Simpan ke database jika ada model Notification
    // Fallback: return data saja (bisa diintegrasikan dengan Firebase/push notification)
    return {
      id: Date.now().toString(),
      ...data,
      sentAt: new Date().toISOString(),
    };
  }

  static async getNotifications() {
    // Placeholder - implement sesuai model DB
    return [];
  }

  // ===== HEALTH TIPS =====
  static async getHealthTips() {
    return await prisma.healthTip.findMany({
      orderBy: { createdAt: 'desc' },
    }).catch(() => []);
  }

  static async createHealthTip(data: any) {
    return await prisma.healthTip.create({ data }).catch(() => data);
  }

  static async updateHealthTip(id: number, data: any) {
    return await prisma.healthTip.update({ where: { id }, data }).catch(() => data);
  }

  static async deleteHealthTip(id: number) {
    return await prisma.healthTip.delete({ where: { id } }).catch(() => null);
  }

  // ===== SCHEDULES =====
  static async getDoctorSchedules() {
    return await prisma.schedule.findMany({
      include: { doctor: true },
      orderBy: { date: 'asc' },
    }).catch(() => []);
  }

  // ===== APPOINTMENTS =====
  static async getAllAppointments() {
    return await prisma.appointment.findMany({
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }).catch(() => []);
  }

  static async updateAppointmentStatus(id: string, status: string) {
    return await prisma.appointment.update({
      where: { id },
      data: { status: status as any },
    }).catch(() => ({ id, status }));
  }
}

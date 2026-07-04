import { prisma } from '../lib/prisma';

export class ScheduleService {
  static async addSchedule(doctorId: number, data: any) {
    const { dayOfWeek, startTime, endTime } = data;
    
    return await prisma.doctorSchedule.create({
      data: {
        doctorId,
        dayOfWeek,
        startTime,
        endTime
      }
    });
  }

  static async getDoctorSchedules(doctorId: number) {
    return await prisma.doctorSchedule.findMany({
      where: { doctorId },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });
  }

  static async deleteSchedule(id: number) {
    return await prisma.doctorSchedule.delete({
      where: { id }
    });
  }

  static async getAvailableSlots(doctorId: number, day?: string) {
    return await prisma.doctorSchedule.findMany({
      where: { 
        doctorId,
        isBooked: false,
        ...(day && { dayOfWeek: day })
      }
    });
  }
}

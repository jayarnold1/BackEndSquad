import { prisma } from '../lib/prisma';
import { AppointmentStatus } from '../generated/prisma';

export class AppointmentService {
  static async createAppointment(userId: string, data: any) {
    const { doctorId, date, time, department, reason, location } = data;

    // Generate unique card number: APT-YEAR-RANDOM
    const year = new Date().getFullYear();
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    const cardNumber = `APT-${year}-${randomStr}`;

    return await prisma.$transaction(async (tx) => {
      // 1.Buat appointment
      const appointment = await tx.appointment.create({
        data: {
          userId,
          doctorId: parseInt(doctorId),
          appointmentDate: new Date(date),
          appointmentTime: time,
          department,
          reason,
          location,
          cardNumber,
          status: AppointmentStatus.PENDING
        },
        include: {
          doctor: {
            select: {
              name: true,
              specialty: true,
              imageUrl: true
            }
          }
        }
      });

      // 2. Slot jadwal yang sesuai sebagai terisi
      const appointmentDate = new Date(date);
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayOfWeek = dayNames[appointmentDate.getDay()];

      const schedule = await tx.doctorSchedule.findFirst({
        where: {
          doctorId: parseInt(doctorId),
          dayOfWeek,
          startTime: time,
          isBooked: false
        }
      });

      if (schedule) {
        await tx.doctorSchedule.update({
          where: { id: schedule.id },
          data: { isBooked: true }
        });
      }

      return appointment;
    });
  }

  static async getUserAppointments(userId: string) {
    return await prisma.appointment.findMany({
      where: { userId },
      include: {
        doctor: {
          select: {
            name: true,
            specialty: true,
            location: true
          }
        }
      },
      orderBy: { appointmentDate: 'desc' }
    });
  }

  static async getAppointmentById(id: number, userId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: true,
        user: {
          select: {
            fullName: true,
            email: true
          }
        }
      }
    });

    if (!appointment) {
      throw new Error('Appointment not found');
    }

    if (appointment.userId !== userId) {
      throw new Error('Access denied');
    }

    return appointment;
  }

  static async cancelAppointment(id: number, userId: string) {
    return await prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.findUnique({ where: { id } });

      if (!appointment || appointment.userId !== userId) {
        throw new Error('Appointment not found or access denied');
      }

      const updatedAppointment = await tx.appointment.update({
        where: { id },
        data: { status: AppointmentStatus.CANCELLED }
      });

      const appointmentDate = new Date(appointment.appointmentDate);
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayOfWeek = dayNames[appointmentDate.getDay()];

      const schedule = await tx.doctorSchedule.findFirst({
        where: {
          doctorId: appointment.doctorId,
          dayOfWeek,
          startTime: appointment.appointmentTime,
          isBooked: true
        }
      });

      if (schedule) {
        await tx.doctorSchedule.update({
          where: { id: schedule.id },
          data: { isBooked: false }
        });
      }

      return updatedAppointment;
    });
  }

  static async updateAppointment(id: number, userId: string, data: any) {
    const appointment = await prisma.appointment.findUnique({ where: { id } });

    if (!appointment || appointment.userId !== userId) {
      throw new Error('Appointment not found or access denied');
    }

    const { doctorId, date, time, department, reason, location, notes } = data;

    return await prisma.appointment.update({
      where: { id },
      data: {
        doctorId: doctorId ? parseInt(doctorId) : undefined,
        appointmentDate: date ? new Date(date) : undefined,
        appointmentTime: time,
        department,
        reason,
        location,
        notes
      },
      include: {
        doctor: true
      }
    });
  }

  static async deleteAppointment(id: number, userId: string) {
    return await prisma.$transaction(async (tx) => {
      const appointment = await tx.appointment.findUnique({ where: { id } });

      if (!appointment) {
        throw new Error('Appointment not found');
      }

      if (appointment.userId !== userId) {
        throw new Error('Access denied');
      }

      const appointmentDate = new Date(appointment.appointmentDate);
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayOfWeek = dayNames[appointmentDate.getDay()];

      const schedule = await tx.doctorSchedule.findFirst({
        where: {
          doctorId: appointment.doctorId,
          dayOfWeek,
          startTime: appointment.appointmentTime,
          isBooked: true
        }
      });

      if (schedule) {
        await tx.doctorSchedule.update({
          where: { id: schedule.id },
          data: { isBooked: false }
        });
      }

      return await tx.appointment.delete({
        where: { id }
      });
    });
  }

  static async generateCalendarLinks(id: number, userId: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true }
    });

    if (!appointment || appointment.userId !== userId) {
      throw new Error('Appointment not found or access denied');
    }

    const title = `Medicare: Janji Temu - ${appointment.doctor.name}`;
    const details = `Janji temu di Medicare Hospital. Dokter: ${appointment.doctor.name} (${appointment.doctor.specialty}). Nomor Kartu: ${appointment.cardNumber}`;
    const location = appointment.location || 'Medicare Hospital';
    
    const dateStr = appointment.appointmentDate.toISOString().split('T')[0].replace(/-/g, '');
    const timeStr = appointment.appointmentTime.replace(/:/g, '') + '00';
    
    const googleUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dateStr}T${timeStr}/${dateStr}T${timeStr}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;

    return {
      title,
      date: appointment.appointmentDate,
      time: appointment.appointmentTime,
      googleCalendarUrl: googleUrl,
    };
  }

  static async getDoctorAppointments(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true }
    });

    if (!user || !user.email) {
      throw new Error('User not found or email missing');
    }

    const doctor = await prisma.doctor.findUnique({
      where: { email: user.email }
    });

    if (!doctor) {
      throw new Error('Doctor profile not found for this user');
    }

    return await prisma.appointment.findMany({
      where: { doctorId: doctor.id },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
            profileImage: true
          }
        }
      },
      orderBy: [
        { appointmentDate: 'desc' },
        { appointmentTime: 'desc' }
      ]
    });
  }
}

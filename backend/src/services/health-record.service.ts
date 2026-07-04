import { prisma } from '../lib/prisma';

export class HealthRecordService {
  static async createRecord(userId: string, data: any) {
    const {
      bloodPressure,
      heartRate,
      temperature,
      weight,
      height,
      bloodSugar,
      symptoms,
      feelings,
      diagnosis,
      prescription,
      notes,
      doctorNotes,
      date
    } = data;

    return await prisma.healthRecord.create({
      data: {
        userId,
        bloodPressure,
        heartRate: heartRate ? parseInt(heartRate) : undefined,
        temperature: temperature ? parseFloat(temperature) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        height: height ? parseFloat(height) : undefined,
        bloodSugar: bloodSugar ? parseInt(bloodSugar) : undefined,
        symptoms,
        feelings,
        diagnosis,
        prescription,
        notes,
        doctorNotes,
        recordDate: date ? new Date(date) : undefined
      }
    });
  }

  static async getUserRecords(userId: string) {
    return await prisma.healthRecord.findMany({
      where: { userId },
      orderBy: { recordDate: 'desc' }
    });
  }

  static async getRecordById(id: number, userId: string, role: string) {
    const record = await prisma.healthRecord.findUnique({
      where: { id },
      include: { user: { select: { fullName: true, email: true } } }
    });

    if (!record) {
      throw new Error('Health record not found');
    }

    // Check ownership
    if (record.userId !== userId && role !== 'ADMIN' && role !== 'DOCTOR') {
      throw new Error('Access denied');
    }

    return record;
  }

  static async getPersonalizedTips(userId: string) {
    const lastRecord = await prisma.healthRecord.findFirst({
      where: { userId },
      orderBy: { recordDate: 'desc' }
    });

    if (!lastRecord) {
      return {
        message: "Belum ada rekam medis. Berikut tips umum untuk Anda.",
        tips: [
          "Minum air putih minimal 8 gelas sehari.",
          "Olahraga rutin 30 menit setiap hari.",
          "Istirahat cukup 7-8 jam semalam."
        ]
      };
    }

    const tips: string[] = [];
    
    // Analisis berdasarkan Tekanan Darah (Contoh: 140/90)
    if (lastRecord.bloodPressure) {
      const systolic = parseInt(lastRecord.bloodPressure.split('/')[0]);
      if (systolic > 130) {
        tips.push("Tekanan darah Anda cenderung tinggi. Kurangi konsumsi garam dan kafein.");
      }
    }

    // Analisis Gula Darah
    if (lastRecord.bloodSugar && lastRecord.bloodSugar > 140) {
      tips.push("Kadar gula darah Anda di atas normal. Kurangi konsumsi makanan manis dan karbohidrat tinggi.");
    }

    // Analisis berdasarkan Gejala/Diagnosis
    const diagnosis = lastRecord.diagnosis?.toLowerCase() || "";
    if (diagnosis.includes("asam lambung") || diagnosis.includes("maag")) {
      tips.push("Hindari makanan pedas, asam, dan jangan telat makan untuk menjaga lambung.");
    }
    if (diagnosis.includes("flu") || diagnosis.includes("batuk")) {
      tips.push("Konsumsi vitamin C dan perbanyak istirahat untuk memulihkan daya tahan tubuh.");
    }

    return {
      lastDiagnosis: lastRecord.diagnosis || "Tidak ada diagnosis spesifik",
      message: "Berdasarkan rekam medis terakhir Anda, berikut saran kesehatan untuk Anda:",
      tips: tips.length > 0 ? tips : ["Kondisi Anda terpantau baik. Pertahankan pola hidup sehat!"]
    };
  }

  static async updateRecord(id: number, userId: string, data: any) {
    const record = await prisma.healthRecord.findUnique({ where: { id } });

    if (!record) throw new Error('Health record not found');
    if (record.userId !== userId) throw new Error('Access denied');

    const {
      bloodPressure,
      heartRate,
      temperature,
      weight,
      height,
      bloodSugar,
      symptoms,
      feelings,
      diagnosis,
      prescription,
      notes,
      doctorNotes,
      date
    } = data;

    return await prisma.healthRecord.update({
      where: { id },
      data: {
        bloodPressure,
        heartRate: heartRate ? parseInt(heartRate) : undefined,
        temperature: temperature ? parseFloat(temperature) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        height: height ? parseFloat(height) : undefined,
        bloodSugar: bloodSugar ? parseInt(bloodSugar) : undefined,
        symptoms,
        feelings,
        diagnosis,
        prescription,
        notes,
        doctorNotes,
        recordDate: date ? new Date(date) : undefined
      }
    });
  }

  static async deleteRecord(id: number, userId: string) {
    const record = await prisma.healthRecord.findUnique({ where: { id } });

    if (!record) throw new Error('Health record not found');
    if (record.userId !== userId) throw new Error('Access denied');

    return await prisma.healthRecord.delete({
      where: { id }
    });
  }
}

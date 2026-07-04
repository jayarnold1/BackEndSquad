import { prisma } from '../lib/prisma';

export class HealthCheckService {
  static async performCheckup(userId: string, data: any) {
    const { 
      bloodPressure, heartRate, temperature, 
      weight, height, bloodSugar, symptoms 
    } = data;

    // 1. Hitung BMI (Body Mass Index) secara otomatis
    let bmiStatus = "N/A";
    if (weight && height) {
      const heightInMeters = height / 100;
      const bmi = weight / (heightInMeters * heightInMeters);
      
      if (bmi < 18.5) bmiStatus = "Underweight";
      else if (bmi < 25) bmiStatus = "Normal";
      else if (bmi < 30) bmiStatus = "Overweight";
      else bmiStatus = "Obese";
    }

    // 2. Simpan ke HealthRecord
    const record = await prisma.healthRecord.create({
      data: {
        userId,
        bloodPressure,
        heartRate: parseInt(heartRate),
        temperature: parseFloat(temperature),
        weight: parseFloat(weight),
        height: parseFloat(height),
        bloodSugar: parseInt(bloodSugar),
        symptoms,
        doctorNotes: `Self Checkup Analysis: BMI is ${bmiStatus}.`
      }
    });

    // 3. Berikan analisis instan untuk response
    return {
      record,
      analysis: {
        bmiStatus,
        healthAlerts: this.getHealthAlerts(data)
      }
    };
  }

  private static getHealthAlerts(data: any) {
    const alerts = [];
    if (data.bloodSugar > 140) alerts.push("Gula darah Anda tinggi. Kurangi konsumsi gula.");
    if (data.heartRate > 100) alerts.push("Detak jantung Anda cukup tinggi saat istirahat.");
    if (data.temperature > 37.5) alerts.push("Suhu tubuh Anda menunjukkan indikasi demam.");
    return alerts.length > 0 ? alerts : ["Kondisi vital Anda terlihat normal."];
  }
}

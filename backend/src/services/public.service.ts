import { prisma } from '../lib/prisma';

export class PublicService {
  static async getDoctors(specialty?: string, search?: string) {
    return await prisma.doctor.findMany({
      where: {
        available: true,
        AND: [
          specialty ? { specialty: { contains: specialty, mode: 'insensitive' } } : {},
          search ? { name: { contains: search, mode: 'insensitive' } } : {},
        ]
      },
      orderBy: [
        { rating: 'desc' },
        { name: 'asc' },
      ],
    });
  }

  static async getDoctorById(id: number) {
    const doctor = await prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctor) {
      throw new Error('Doctor not found');
    }

    // In a real app, we would have a Review model and use include
    // For now, let's just return the doctor
    return {
      ...doctor,
      reviews: [], // Placeholder
    };
  }

  static async getMedicines() {
    return await prisma.medicine.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { name: 'asc' },
    });
  }

  static async getEquipment() {
    return await prisma.medicalEquipment.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { name: 'asc' },
    });
  }

  static async getBloodStock() {
    return await prisma.bloodStock.findMany({
      orderBy: { bloodType: 'asc' },
    });
  }

  static async getHealthTips() {
    // ... existing health tips
    return [
      { id: 1, title: '8 Foods Showing Foods to Prevent Anemia', category: 'Nutrition', date: '2023-11-09', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400' },
      { id: 2, title: '7 Best Restaurants for Hepatitis Sufferers', category: 'Nutrition', date: '2023-11-09', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
      { id: 3, title: '12 Foods That Contain Protein Good for the Body', category: 'Nutrition', date: '2023-11-09', image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400' }
    ];
  }

  // --- BMKG REAL API INTEGRATION ---
  private static BMKG_BASE_URL = 'https://bmkg-cuaca-api.vercel.app';

  private static async fetchBMKG(url: string) {
    return await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
  }

  static async getProvinces() {
    const response = await this.fetchBMKG(`${this.BMKG_BASE_URL}/provinces`);
    return response.data;
  }

  static async getDistricts(provinceId: string) {
    const response = await this.fetchBMKG(`${this.BMKG_BASE_URL}/districts?provinceId=${provinceId}`);
    return response.data;
  }

  static async getWeatherData(provinceId: string, districtId: string) {
    const response = await this.fetchBMKG(`${this.BMKG_BASE_URL}/cuaca?provinceId=${provinceId}&districtId=${districtId}`);
    
    const weatherData = response.data;
    let recommendation = 'Kondisi normal, tetap jaga kesehatan.';
    
    if (weatherData.weather && weatherData.weather.toLowerCase().includes('hujan')) {
      recommendation = 'Sedang hujan, siapkan payung dan jaga daya tahan tubuh agar tidak flu.';
    } else if (weatherData.temp && parseInt(weatherData.temp) > 32) {
      recommendation = 'Cuaca sangat panas, perbanyak minum air putih untuk menghindari dehidrasi.';
    }

    return {
      ...weatherData,
      recommendation,
      source: 'Data BMKG Terkini'
    };
  }
}

import axios from 'axios';

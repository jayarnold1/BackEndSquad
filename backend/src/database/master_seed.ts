import { PrismaClient } from '../generated/prisma';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting Master Seed...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Default Users
  const users = [
    { email: 'admin@medicare.com', fullName: 'System Admin', role: 'ADMIN' },
    { email: 'pasien@medicare.com', fullName: 'Pasien Medicare', role: 'USER' },
    { email: 'dokter@medicare.com', fullName: 'Dr. Medicare', role: 'DOCTOR' },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        password: hashedPassword,
        fullName: u.fullName,
        role: u.role as any
      }
    });
  }
  console.log('✅ Users restored.');

  // 2. Create Hospitals
  const hospitals = [
    { name: 'Medicare Center Jakarta', address: 'Jl. Sudirman No. 1, Jakarta', latitude: -6.2088, longitude: 106.8456 },
    { name: 'Medicare Clinic Bandung', address: 'Jl. Asia Afrika No. 10, Bandung', latitude: -6.9175, longitude: 107.6191 },
    { name: 'Medicare Hospital Surabaya', address: 'Jl. Tunjungan No. 5, Surabaya', latitude: -7.2575, longitude: 112.7521 },
  ];

  for (const h of hospitals) {
    const hospital = await prisma.hospital.upsert({
      where: { id: hospitals.indexOf(h) + 1 },
      update: h,
      create: h
    });

    // 3. Add Blood Stocks
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const bt of bloodTypes) {
      await prisma.bloodStock.upsert({
        where: { hospitalId_bloodType: { hospitalId: hospital.id, bloodType: bt } },
        update: {},
        create: {
          hospitalId: hospital.id,
          bloodType: bt,
          stock: 50
        }
      });
    }

    // 4. Add Medicines
    await prisma.medicine.create({
      data: {
        hospitalId: hospital.id,
        name: 'Paracetamol',
        price: 5000,
        stock: 100,
        category: 'Obat Bebas'
      }
    });
  }
  console.log('✅ Hospitals and Stocks restored.');

  // 5. Create Doctor Profile for dokter@medicare.com
  await prisma.doctor.upsert({
    where: { email: 'dokter@medicare.com' },
    update: {},
    create: {
      name: 'Dr. Medicare',
      email: 'dokter@medicare.com',
      specialty: 'Umum',
      experienceYears: 10,
      location: 'Jakarta',
      available: true
    }
  });
  console.log('✅ Doctor profile restored.');

  console.log('🚀 Master Seed Completed! You can login now.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

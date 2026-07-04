import { PrismaClient } from '../generated/prisma';
const prisma = new PrismaClient();

async function main() {
  const doctorEmail = 'dokter@medicare.com';
  
  // Pastikan data dokter ada di tabel 'doctors' agar sinkron dengan akun loginnya
  const doctor = await prisma.doctor.upsert({
    where: { email: doctorEmail },
    update: {},
    create: {
      name: 'Dr. Sarah Johnson',
      specialty: 'Cardiology',
      email: doctorEmail,
      phone: '08123456789',
      experienceYears: 10,
      location: 'Medicare Hospital Room 101',
      available: true
    },
  });

  console.log('Doctor profile synced:', doctor);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '../generated/prisma';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const users = [
    {
      email: 'pasien@medicare.com',
      fullName: 'Budi Pasien',
      password,
      role: 'USER',
      phone: '08123456789'
    },
    {
      email: 'dokter@medicare.com',
      fullName: 'Dr. Siti Aminah',
      password,
      role: 'DOCTOR',
      phone: '08129999888'
    },
    {
      email: 'admin@medicare.com',
      fullName: 'Super Admin',
      password,
      role: 'ADMIN',
      phone: '08111112222'
    }
  ];

  console.log('Seeding users...');

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        fullName: u.fullName,
        password: u.password,
        role: u.role as any,
        phone: u.phone
      }
    });
    console.log(`User created/exists: ${u.email} (${u.role})`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

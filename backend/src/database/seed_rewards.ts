import { PrismaClient } from '../generated/prisma';
const prisma = new PrismaClient();

async function main() {
  const rewards = [
    { name: 'Voucher Belanja Rp 50.000', pointsCost: 100, stock: 50, description: 'Voucher belanja di Alfamart/Indomaret' },
    { name: 'Kaos Eksklusif Medicare', pointsCost: 150, stock: 20, description: 'Kaos katun premium Medicare' },
    { name: 'Free Konsultasi Dokter Umum', pointsCost: 200, stock: 100, description: 'Gratis 1x konsultasi dengan dokter umum' },
    { name: 'Paket Vitamin C', pointsCost: 80, stock: 30, description: '1 botol suplemen Vitamin C 500mg' },
  ];

  for (const r of rewards) {
    await prisma.reward.upsert({
      where: { id: rewards.indexOf(r) + 1 }, // Simpel untuk seeding
      update: r,
      create: r,
    });
  }

  console.log('Rewards seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

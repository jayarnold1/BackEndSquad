import { PrismaClient } from '../generated/prisma';
const prisma = new PrismaClient();

async function main() {
  // 1. Create Hospitals
  const hospitals = [
    { name: 'Medicare Center Jakarta', address: 'Jl. Sudirman No. 1, Jakarta', latitude: -6.2088, longitude: 106.8456 },
    { name: 'Medicare Clinic Bandung', address: 'Jl. Asia Afrika No. 10, Bandung', latitude: -6.9175, longitude: 107.6191 },
    { name: 'Medicare Hospital Surabaya', address: 'Jl. Tunjungan No. 5, Surabaya', latitude: -7.2575, longitude: 112.7521 },
  ];

  for (const h of hospitals) {
    const hospital = await prisma.hospital.create({ data: h });

    // 2. Add Blood Stocks for each hospital
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const bt of bloodTypes) {
      await prisma.bloodStock.create({
        data: {
          hospitalId: hospital.id,
          bloodType: bt,
          stock: Math.floor(Math.random() * 50) + 10
        }
      });
    }

    // 3. Add some Medicines for each hospital
    await prisma.medicine.create({
      data: {
        hospitalId: hospital.id,
        name: 'Paracetamol',
        price: 5000,
        stock: 100,
        category: 'Obat Bebas'
      }
    });

    await prisma.medicine.create({
      data: {
        hospitalId: hospital.id,
        name: 'Amoxicillin',
        price: 15000,
        stock: 50,
        category: 'Antibiotik'
      }
    });
  }

  console.log('Hospitals and Stocks seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

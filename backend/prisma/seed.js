/**
 * Prisma Seed - Data Master Pegawai DPUPR Kab. Karimun (WhatsApp Integrated)
 * Developer ID / Signature: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');

async function main() {
  console.log('[Oultra29] Memulai seeding data master pegawai & nomor WhatsApp...');

  // Daftar pegawai dengan nomor HP format internasional WhatsApp (62...)
  const daftarPegawai = [
    {
      nip: '197211072006041011',
      name: 'Mohamad Almansa Fitra., S.T., M.M.',
      phone: '62811695409',
      role: 'KPA',
    },
    {
      nip: '198509212010011005',
      name: 'Budi Santoso, S.T.',
      phone: '6281270002222',
      role: 'pptk',
    },
    {
      nip: '198007292007011008',
      name: 'Heri Oultrasari',
      phone: '6282172187633',
      role: 'Operator',
    },
  ];

  for (const pegawai of daftarPegawai) {
    const defaultPassword = await bcrypt.hash('pudrkarimun2026', 10);

    const upsertPegawai = await prisma.user.upsert({
      where: { nip: pegawai.nip },
      update: {
        name: pegawai.name,
        phone: pegawai.phone,
        role: pegawai.role,
      },
      create: {
        nip: pegawai.nip,
        name: pegawai.name,
        phone: pegawai.phone,
        password: defaultPassword,
        role: pegawai.role,
        isVerified: true,
      },
    });

    console.log(`[Oultra29] Terdaftar: ${upsertPegawai.name} | WA: wa.me/${upsertPegawai.phone}`);
  }

  console.log('[Oultra29] Seeding data pegawai WhatsApp selesai!');
}

main()
  .catch((e) => {
    console.error('[Oultra29] Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
/**
 * Script Seeding Administrator SDA - SIPeKaK SDA DPUPR Karimun
 * Developer ID: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const db = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('password', 10);

    const admin = await db.user.upsert({
        where: {
            nip: "198007292007011008"
        },
        update: {
            password: hashedPassword
        },
        create: {
            nama_lengkap: "Administrator SDA",
            nip: "198007292007011008",
            jabatan_struktural: "Administrator Bidang SDA",
            jabatan_kegiatan: "Admin Sistem SIKK",
            no_handphone: "6282172187633", // Pastikan tertulis no_handphone, bukan no_hp
            password: hashedPassword,
        }
    });

    console.log(`[Oultra29] Admin user seeded successfully: ${admin.nip}`);
}

main()
    .catch((e) => {
        console.error('[Oultra29] Seeding error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await db.$disconnect();
    });
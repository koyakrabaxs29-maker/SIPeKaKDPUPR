// Developer ID: Oultra29
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch {
  bcrypt = require('bcryptjs');
}

async function ensureDefaultUser(prisma) {
  const defaultNip = '198007292007011008';
  const existing = await prisma.user.findUnique({
    where: { nip: defaultNip }
  });

  if (!existing) {
    const hashedPassword = await bcrypt.hash('Karimun2026!', 10);
    await prisma.user.create({
      data: {
        nip: defaultNip,
        nama_lengkap: 'Administrator SIPeKaK',
        jabatan_struktural: 'Pengelola Teknis Kegiatan',
        jabatan_kegiatan: 'Administrator Sistem',
        password: hashedPassword
      }
    });
    console.log(`[Oultra29] Akun default NIP ${defaultNip} berhasil dibuat.`);
  }
}

module.exports = ensureDefaultUser;
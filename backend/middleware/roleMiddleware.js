/**
 * Middleware Pembatasan Hak Akses Berbasis Peran (RBAC) - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const resolveUserTier = (user = {}) => {
  const jabKeg = String(user.jabatan_kegiatan || user.role || '').toLowerCase();
  const jabStruk = String(user.jabatan_struktural || '').toLowerCase();
  const nip = String(user.nip || '').trim();

  // [Oultra29] Deteksi Kepala Dinas / Pengguna Anggaran (PA)
  const isKepalaDinasAtauPa =
    /kepala\s*dinas|\bkadis\b|pengguna\s*anggaran|\bpa\b/.test(jabKeg) ||
    /kepala\s*dinas|\bkadis\b|pengguna\s*anggaran|\bpa\b/.test(jabStruk);

  // Oultra29 — Izinkan peran SOTK & personil DPUPR
  // Tier 1: Administrator Sistem, Kepala Bidang, Kepala Dinas / PA, atau Kuasa Pengguna Anggaran (KPA)
  const superAdminNips = String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (
    superAdminNips.includes(nip) ||
    isKepalaDinasAtauPa ||
    /admin|administrator|(kepala|ka\.?)\s*bidang|\bkabid\b|kuasa\s*pengguna\s*anggaran|\bkpa\b/.test(jabKeg) ||
    /(kepala|ka\.?)\s*bidang|\bkabid\b/.test(jabStruk)
  ) {
    return 'ADMIN_KPA';
  }

  // Tier 2: PPK, PPTK, Bendahara, PPK Keuangan, Tim Teknis, Administrasi Keuangan
  if (
    /pejabat\s*pembuat\s*komitmen|\bppk\b|pejabat\s*pelaksana\s*teknis|\bpptk\b|pengelola|sekretaris|kepala\s*sub\s*bagian|\bkasubbag\b|bendahara|penatausahaan\s*keuangan|tim\s*teknis|pemeriksa\s*hasil|administrasi\s*keuangan/.test(jabKeg) ||
    /pejabat\s*fungsional/.test(jabStruk)
  ) {
    return 'PEJABAT_TEKNIS_KEUANGAN';
  }

  // Tier 3: Direksi Lapangan / Pengawas & Staf Umum
  return 'PENGAWAS_STAF';
};

const evaluateAccess = (writeOnly, allowedTiers) => {
  return async (req, res, next) => {
    if (req.method === 'OPTIONS') {
      return next();
    }
    if (writeOnly && ['GET', 'HEAD'].includes(req.method)) {
      return next();
    }

    try {
      let currentUser = req.user || {};

      // Ambil profil jabatan terkini dari DB jika belum lengkap di payload JWT
      if (currentUser.id && (!currentUser.jabatan_kegiatan && !currentUser.jabatan_struktural)) {
        const dbUser = await prisma.user.findUnique({
          where: { id: Number(currentUser.id) },
          select: {
            id: true,
            nip: true,
            jabatan_kegiatan: true,
            jabatan_struktural: true,
          },
        });
        if (dbUser) {
          currentUser = { ...currentUser, ...dbUser };
        }
      }

      const tier = resolveUserTier(currentUser);
      req.userTier = tier;

      if (!allowedTiers.includes(tier)) {
        return res.status(403).json({
          success: false,
          message: `Akses ditolak (RBAC). Peran Anda (${currentUser.jabatan_kegiatan || tier}) tidak memiliki otorisasi pada modul ini.`,
        });
      }

      return next();
    } catch (err) {
      console.error('[Oultra29] RBAC Middleware Error:', err.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memverifikasi hak akses peran.',
      });
    }
  };
};

// Membatasi operasi tulis (POST, PUT, PATCH, DELETE)
const authorizeWriteTiers = (...allowedTiers) => evaluateAccess(true, allowedTiers);

// Membatasi seluruh operasi (GET, POST, PUT, PATCH, DELETE) untuk modul sensitif
const authorizeTiers = (...allowedTiers) => evaluateAccess(false, allowedTiers);

module.exports = {
  resolveUserTier,
  authorizeWriteTiers,
  authorizeTiers,
};

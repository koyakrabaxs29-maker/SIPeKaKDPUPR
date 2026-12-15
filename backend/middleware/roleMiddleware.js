/**
 * Middleware RBAC & Isolasi SOTK - SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getSuperAdminNips = () =>
  String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const getPaNips = () =>
  String(process.env.PA_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const normalizeRoleKey = (user = {}) => {
  const nip = String(user.nip || '').trim();
  const rawRole = String(user.role || '').trim().toLowerCase();
  const jabKeg = String(user.jabatan_kegiatan || '').trim().toLowerCase();
  const jabStruk = String(user.jabatan_struktural || '').trim().toLowerCase();
  const combined = `${rawRole} ${jabKeg} ${jabStruk}`;

  if (
    getSuperAdminNips().includes(nip) ||
    /\bsuper[\s_-]*admin\b|admin\s*(utama|sistem|aplikasi)|administrator(\s*sistem)?/.test(combined)
  ) {
    return 'SUPER_ADMIN';
  }

  if (
    getPaNips().includes(nip) ||
    /\bpa\b|pengguna\s*anggaran|kepala\s*dinas|\bkadis\b/.test(combined)
  ) {
    return 'PA';
  }

  if (/admin[\s_-]*bidang|admin\s*sotk|operator\s*bidang\s*admin/.test(combined)) {
    return 'ADMIN_BIDANG';
  }

  if (/\bkpa\b|kuasa\s*pengguna\s*anggaran|(kepala|ka\.?)\s*bidang|\bkabid\b/.test(combined)) {
    return 'KPA';
  }

  if (/pejabat\s*pembuat\s*komitmen|\bppk\b/.test(combined)) {
    return 'PPK';
  }

  if (/pejabat\s*pelaksana\s*teknis|\bpptk\b/.test(combined)) {
    return 'PPTK';
  }

  if (/staf\s*keuangan|bendahara|penatausahaan\s*keuangan|administrasi\s*keuangan/.test(combined)) {
    return 'STAF_KEUANGAN';
  }

  return 'STAF_BIDANG';
};

// Memetakan peran detail ke tier legacy agar kompatibel dengan rute lama [Oultra29]
const resolveUserTier = (user = {}) => {
  const roleKey = normalizeRoleKey(user);
  if (roleKey === 'SUPER_ADMIN' || roleKey === 'ADMIN_BIDANG' || roleKey === 'KPA') {
    return 'ADMIN_KPA';
  }
  if (roleKey === 'PA' || roleKey === 'PPK' || roleKey === 'PPTK' || roleKey === 'STAF_KEUANGAN') {
    return 'PEJABAT_TEKNIS_KEUANGAN';
  }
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

      if (currentUser.id && (!currentUser.jabatan_kegiatan && !currentUser.jabatan_struktural && !currentUser.role)) {
        const dbUser = await prisma.user.findUnique({
          where: { id: Number(currentUser.id) },
          select: {
            id: true,
            nip: true,
            sotk_id: true,
            jabatan_kegiatan: true,
            jabatan_struktural: true,
          },
        });
        if (dbUser) {
          currentUser = { ...currentUser, ...dbUser };
        }
      }

      const roleKey = normalizeRoleKey(currentUser);
      const tier = resolveUserTier(currentUser);
      req.userRoleKey = roleKey;
      req.userTier = tier;

      if (!allowedTiers.includes(tier) && !allowedTiers.includes(roleKey)) {
        return res.status(403).json({
          success: false,
          message: `Akses ditolak (RBAC). Peran Anda (${roleKey}) tidak memiliki otorisasi pada modul ini.`,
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

const authorizeWriteTiers = (...allowedTiers) => evaluateAccess(true, allowedTiers);
const authorizeTiers = (...allowedTiers) => evaluateAccess(false, allowedTiers);

module.exports = {
  normalizeRoleKey,
  resolveUserTier,
  authorizeWriteTiers,
  authorizeTiers,
};

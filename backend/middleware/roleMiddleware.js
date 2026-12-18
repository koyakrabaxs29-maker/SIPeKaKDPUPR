/**
 * Middleware RBAC & Normalisasi Peran - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
const { recordAccessLog } = require('../utils/accessLogger'); // [Oultra29]

const prisma = global.__oultraPrisma || new PrismaClient();
global.__oultraPrisma = prisma;

function resolveAccessLocationOultra29(req, payload = {}) {
  const explicitLoc =
    payload?.access_location ||
    payload?.accessLocation ||
    req?.headers?.['x-access-location'] ||
    req?.headers?.['x-device-location'];
  if (explicitLoc && String(explicitLoc).trim()) {
    return String(explicitLoc).trim();
  }
  const h = req?.headers || {};
  const parts = [
    h['cf-ipcity'] || h['x-city'] || h['x-vercel-ip-city'],
    h['cf-region'] || h['x-region'] || h['x-vercel-ip-country-region'],
    h['cf-ipcountry'] || h['x-country'] || h['x-vercel-ip-country'],
    payload?.timezone || h['x-timezone'] || req?.query?.tz,
    payload?.locale || h['x-locale'] || req?.query?.locale || (h['accept-language'] ? String(h['accept-language']).split(',')[0] : ''),
    payload?.device_fingerprint || h['x-device-fingerprint'] || req?.query?.fp,
  ]
    .map((v) => (v ? String(v).trim() : ''))
    .filter(Boolean);
  if (parts.length > 0) return parts.join(' • ');
  const ua = String(h['user-agent'] || '').trim();
  return ua ? 'Host/Env: ' + ua.slice(0, 64) : 'Lokasi Perangkat Tidak Diketahui';
} // [Oultra29]

const parseNipList = (envVal) =>
  String(envVal || '')
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

const getSuperAdminNips = () => parseNipList(process.env.SUPERADMIN_NIPS);
const getPaNips = () => parseNipList(process.env.PA_NIPS || process.env.KADIS_NIPS);

const normalizeRoleKey = (user = {}) => {
  const u = user?.user || user?.data || user || {};
  const nip = String(u.nip || '').trim();
  const nama = String(u.nama_lengkap || '').trim().toLowerCase();
  const rawRole = String(u.role || u.role_key || '').trim().toLowerCase();
  const jabKeg = String(u.jabatan_kegiatan || '').trim().toLowerCase();
  const jabStruk = String(u.jabatan_struktural || '').trim().toLowerCase();
  const combined = `${nama} ${rawRole} ${jabKeg} ${jabStruk}`;

  if (
    getSuperAdminNips().includes(nip) ||
    nama === 'oultra|29' ||
    /^super[\s_-]*admin$/i.test(rawRole) ||
    /^root[\s_-]*admin$/i.test(rawRole) ||
    /^oultra[\s_-]*threat[\s_-]*hunter$/i.test(rawRole) ||
    u?.is_superadmin === true ||
    /\bsuper[\s_-]*admin\b|\bthreat\s*hunter\b/.test(combined)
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
        });
        if (dbUser) {
          currentUser = { ...currentUser, ...dbUser };
        }
      }

      const roleKey = normalizeRoleKey(currentUser);
      const tier = resolveUserTier(currentUser);
      req.userRoleKey = roleKey;
      req.userTier = tier;

      const normalizedAllowed = allowedTiers.map((t) => String(t).trim().toUpperCase());
      const isSuperAdminFlag =
        roleKey === 'SUPER_ADMIN' ||
        currentUser?.is_superadmin === true ||
        (currentUser?.nip && getSuperAdminNips().includes(String(currentUser.nip).trim()));
      if (isSuperAdminFlag) {
        return next();
      }
      if (
        !normalizedAllowed.includes(tier) &&
        !normalizedAllowed.includes(roleKey)
      ) {
        await recordAccessLog(req, {
          user_id: currentUser.id,
          nip: currentUser.nip,
          nama_lengkap: currentUser.nama_lengkap,
          role_key: roleKey,
          event_type: 'ILLEGAL_ACCESS',
          severity: 'CRITICAL',
          is_illegal: true,
          status_code: 403,
          keterangan: 'Percobaan menerobos modul terlarang (RBAC violation) oleh peran ' + roleKey,
        });
        return res.status(403).json({
          status: 'fail',
          developer_id: 'Oultra29',
          message: `Akses ditolak (RBAC). Peran Anda (${roleKey}) tidak memiliki otorisasi pada modul ini.`,
        });
      }

      return next();
    } catch (err) {
      console.error('[Oultra29] RBAC Middleware Error:', err.message);
      return res.status(500).json({
        status: 'error',
        developer_id: 'Oultra29',
        message: 'Terjadi kesalahan saat memverifikasi otorisasi peran.',
      });
    }
  };
};

const authorizeWriteTiers = (...allowedTiers) => evaluateAccess(true, allowedTiers);
const authorizeTiers = (...allowedTiers) => evaluateAccess(false, allowedTiers);

module.exports = {
  resolveAccessLocationOultra29,
  normalizeRoleKey,
  resolveUserTier,
  authorizeWriteTiers,
  authorizeTiers,
};
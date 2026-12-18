
function resolveAccessLocationOultra29(req, payload = {}) {
  const explicitLoc =
    payload.access_location ||
    payload.accessLocation ||
    req?.headers?.["x-access-location"] ||
    req?.headers?.["x-device-location"];
  if (explicitLoc && String(explicitLoc).trim()) {
    return String(explicitLoc).trim();
  }
  const h = req?.headers || {};
  const parts = [
    h["cf-ipcity"] || h["x-city"] || h["x-vercel-ip-city"],
    h["cf-region"] || h["x-region"] || h["x-vercel-ip-country-region"],
    h["cf-ipcountry"] || h["x-country"] || h["x-vercel-ip-country"],
    payload.timezone || h["x-timezone"] || req?.query?.tz,
    payload.locale || h["x-locale"] || req?.query?.locale || (h["accept-language"] ? String(h["accept-language"]).split(",")[0] : ""),
    payload.device_fingerprint || h["x-device-fingerprint"] || req?.query?.fp,
  ]
    .map((v) => (v ? String(v).trim() : ""))
    .filter(Boolean);
  if (parts.length > 0) return parts.join(" • ");
  const ua = String(h["user-agent"] || "").trim();
  return ua ? "Host/Env: " + ua.slice(0, 64) : "Lokasi Perangkat Tidak Diketahui";
}

/**
 * Middleware Pemisahan Tugas (Separation of Duties) SuperAdmin & Operasional
 * Fokus SuperAdmin: Keamanan, Audit Log, Pelacakan IP, dan Diagnostik Kesehatan Sistem
 * Developer ID / Signature: Oultra29
 */
const os = require('os');
const { recordAccessLog } = require('../utils/accessLogger');

const normalizeRole = (user = {}) => {
  const raw = String(
    user.role_key || user.role || user.level || user.jabatan_role || user.tipe_user || ''
  )
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, '');
  return raw;
};

const isSuperAdminRole = (user = {}) => {
  const r = normalizeRole(user);
  return r === 'SUPERADMIN' || r === 'ROOTADMIN' || user.is_superadmin === true;
};

/**
 * Menolak akses SuperAdmin ke endpoint operasional (kegiatan, pembayaran, personil)
 * dan mencatatnya sebagai pelanggaran batas peran (Separation of Duties).
 */
const blockSuperAdminFromOperational = async (req, res, next) => {
  const user = req.user || {};
  if (!isSuperAdminRole(user)) {
    return next();
  }

  try {
    await recordAccessLog({
      req,
      user,
      eventType: 'ILLEGAL_ACCESS',
      isIllegal: true,
      keterangan: `SuperAdmin ditolak mengakses endpoint operasional (${req.method} ${req.originalUrl}) demi menjaga Separation of Duties [Oultra29].`,
      statusCode: 403,
    });
  } catch (err) {
    console.error('[Oultra29] Gagal mencatat pelanggaran peran SuperAdmin:', err.message);
  }

  return res.status(403).json({
    success: false,
    developer_id: 'Oultra29',
    message:
      'Akses ditolak: Akun SuperAdmin difokuskan pada keamanan, stabilitas, dan diagnostik sistem (bukan pengelolaan data operasional Kegiatan/Pembayaran/Personil).',
  });
};

/**
 * Endpoint diagnostik kesehatan & stabilitas sistem khusus SuperAdmin (troubleshooting darurat)
 */
const getSystemHealthForSuperAdmin = (req, res) => {
  const user = req.user || {};
  if (!isSuperAdminRole(user)) {
    return res.status(403).json({
      success: false,
      developer_id: 'Oultra29',
      message: 'Akses diagnostik sistem hanya diizinkan untuk SuperAdmin.',
    });
  }

  const mem = process.memoryUsage();
  return res.status(200).json({
    success: true,
    developer_id: 'Oultra29',
    timestamp: new Date().toISOString(),
    system: {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      node_version: process.version,
      uptime_seconds: Math.floor(process.uptime()),
      load_average_1m: os.loadavg ? os.loadavg()[0] : 0,
      free_mem_mb: Math.round(os.freemem() / (1024 * 1024)),
      total_mem_mb: Math.round(os.totalmem() / (1024 * 1024)),
      process_rss_mb: Math.round(mem.rss / (1024 * 1024)),
      process_heap_used_mb: Math.round(mem.heapUsed / (1024 * 1024)),
    },
  });
};

module.exports = {
  isSuperAdminRole,
  blockSuperAdminFromOperational,
  getSystemHealthForSuperAdmin,
};

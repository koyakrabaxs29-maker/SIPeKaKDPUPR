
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
- Middleware Verifikasi JWT Token - SIPeKaK SDA DPUPR Karimun
- Developer ID / Signature: Oultra29
 */
const jwt = require('jsonwebtoken');
const { isTokenRevoked } = require('../utils/sessionSecurity');
const { recordAccessLog } = require('../utils/accessLogger'); // [Oultra29]

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token || token === 'null' || token === 'undefined') {
    recordAccessLog(req, { event_type: 'ILLEGAL_ACCESS', severity: 'CRITICAL', is_illegal: true, status_code: 401, keterangan: 'Unauthorized access attempt to a protected API without an authentication token.' });
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token autentikasi tidak ditemukan.'
    });
  }

  if (isTokenRevoked(token)) {
    return res.status(401).json({
      success: false,
      message: 'Sesi Anda telah diakhiri (logout). Silakan login kembali.'
    });
  }

  try {
    const { JWT_SECRET: secret } = require('../config/jwtConfig');
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    req.token = token;
    next();
  } catch (err) {
    console.warn('[Oultra29] Verifikasi token gagal:', err.message);
    recordAccessLog(req, { event_type: 'ILLEGAL_ACCESS', severity: 'CRITICAL', is_illegal: true, status_code: 401, keterangan: 'Token autentikasi tidak valid / dimanipulasi: ' + err.message });
    return res.status(401).json({
      success: false,
      message: 'Sesi login telah berakhir atau token tidak valid.'
    });
  }
};

module.exports = verifyToken;



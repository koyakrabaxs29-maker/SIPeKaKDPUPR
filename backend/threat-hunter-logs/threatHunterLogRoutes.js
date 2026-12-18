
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
 * Routes Log Access (Khusus SuperAdmin) - SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
const express = require('express');
const router = express.Router();
const { authorizeTiers } = require('../middleware/roleMiddleware');
const { getAccessLogs, clearOldAccessLogs } = require('./threatHunterLogController');

router.get('/', authorizeTiers('SUPER_ADMIN'), getAccessLogs);
router.delete('/', authorizeTiers('SUPER_ADMIN'), clearOldAccessLogs);

module.exports = router;

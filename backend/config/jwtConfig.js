/**
 * Konfigurasi Kunci Rahasia JWT Terpusat - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const crypto = require('crypto');

const rawSecret = String(process.env.JWT_SECRET || '').trim();
const isProduction = String(process.env.NODE_ENV || '').trim().toLowerCase() === 'production';

if (isProduction && (!rawSecret || rawSecret.length < 24 || rawSecret === 'secret_oultra29')) {
  console.error(
    '[Oultra29][SECURITY FATAL] JWT_SECRET wajib diisi minimal 24 karakter acak di .env saat NODE_ENV=production!'
  );
  process.exit(1);
}

const JWT_SECRET = rawSecret || crypto.randomBytes(32).toString('hex');

module.exports = { JWT_SECRET };

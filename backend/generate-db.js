/**
 * Script Bypass Generator Prisma (Bin Version) - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const { execSync } = require('child_process');

try {
  console.log('[Oultra29] Menjalankan Prisma Client Generator via bin.js...');
  // Menggunakan biner utama prisma di dalam node_modules/prisma/bin.js
  execSync('node node_modules/prisma/bin.js generate', { stdio: 'inherit' });
  console.log('[Oultra29] Berhasil! Prisma Client telah di-generate.');
} catch (err) {
  console.error('[Oultra29] Gagal generate:', err.message);
}
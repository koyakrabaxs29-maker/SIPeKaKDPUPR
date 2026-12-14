const fs = require('fs');
const path = require('path');

console.log('[Oultra29] Memperbaiki dan membuat direktori Prisma Client secara manual...');

const prismaClientDir = path.join(__dirname, 'node_modules', '.prisma', 'client');
if (!fs.existsSync(prismaClientDir)) {
  fs.mkdirSync(prismaClientDir, { recursive: true });
}

// Salin atau buat file default client jika belum ada
const defaultClientCode = `
module.exports = require('@prisma/client');
`;
fs.writeFileSync(path.join(prismaClientDir, 'index.js'), defaultClientCode);

console.log('[Oultra29] Direktori .prisma/client berhasil disiapkan!');

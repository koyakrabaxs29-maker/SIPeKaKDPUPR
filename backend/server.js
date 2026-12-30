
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
 * Server Utama Backend - SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
 * Developer ID: Oultra29
 */
require('dotenv').config();
require('./config/jwtConfig');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet'); // [Oultra29]
const rateLimit = require('express-rate-limit'); // [Oultra29]
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const ensureDefaultUser = require('./config/ensureDefaultUser');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5001;
const isProduction = String(process.env.NODE_ENV || '').trim().toLowerCase() === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.disable('x-powered-by'); // [Oultra29]
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-site' },
})); // [Oultra29]

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Terlalu banyak percobaan login. Coba lagi beberapa menit.' },
}); // [Oultra29]

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
}); // [Oultra29]

app.use('/api/auth/login', authLimiter); // [Oultra29]
app.use('/api', apiLimiter); // [Oultra29]

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (isProduction || req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://127.0.0.1:4173', 'http://localhost:5174', 'http://127.0.0.1:5174']; // Oultra29
const envOrigins = String(process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
const allowedOrigins = envOrigins.length > 0 ? envOrigins : defaultOrigins;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin tidak diizinkan oleh kebijakan CORS SIPeKaK: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Device-IP', 'X-Network-IP', 'X-Device-Info'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
  if (!isProduction || req.method !== 'GET') {
    console.log(`[Oultra29 API] ${req.method} ${req.url}`);
  }
  next();
});

const verifyToken = require('./middleware/verifyToken');
const authRoutes = require('./routes/authRoutes');
const squadRoutes = require('./routes/squadRoutes');
const kegiatanRoutes = require('./routes/kegiatanRoutes');
const progresRoutes = require('./routes/progresRoutes');
const pembayaranRoutes = require('./routes/pembayaranRoutes');
const accessLogRoutes = require('./routes/accessLogRoutes'); // [Oultra29]
// [Oultra29] Pemisahan tugas SuperAdmin (keamanan & diagnostik sistem)
const { blockSuperAdminFromOperational, getSystemHealthForSuperAdmin } = require('./middleware/superAdminGuard');

// [Oultra29] Endpoint diagnostik kesehatan sistem khusus SuperAdmin
app.get('/api/system-health', verifyToken, getSystemHealthForSuperAdmin);

// [Oultra29] Blokir SuperAdmin pada rute operasional (Separation of Duties)
app.use(['/api/kegiatan', '/api/pembayaran', '/api/personil', '/api/squad'], verifyToken, blockSuperAdminFromOperational);

app.use('/api/auth', authRoutes);
app.use('/api/squad', verifyToken, squadRoutes);
app.use('/api/kegiatan', verifyToken, kegiatanRoutes);
app.use('/api/progres', verifyToken, progresRoutes);
app.use('/api/pembayaran', verifyToken, pembayaranRoutes);
app.use('/api/access-logs', verifyToken, accessLogRoutes); // [Oultra29]
app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'deny',
    index: false,
  })
);

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      database: 'connected',
      port: PORT,
      developer: 'Oultra29',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: isProduction ? 'Layanan basis data tidak tersedia.' : err.message,
      developer: 'Oultra29',
    });
  }
});

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API SIPeKaK Bidang SDA DPUPR Karimun Running',
    developer: 'Oultra29',
  });
});

app.use((err, req, res, next) => {
  if (err) {
    console.error('[Oultra29 Middleware Error]', err.message);
    const isClientError =
      err.name === 'MulterError' ||
      err.message?.includes('Format file') ||
      err.message?.includes('CORS');
    const statusCode = isClientError ? 400 : err.status || 500;
    return res.status(statusCode).json({
      success: false,
      message:
        isProduction && statusCode >= 500
          ? 'Terjadi kesalahan internal pada server.'
          : err.message || 'Terjadi kesalahan pada permintaan.',
      developer: 'Oultra29',
    });
  }
  next();
});

async function startServer() {
  try {
    await ensureDefaultUser(prisma);
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user') THEN
          ALTER TABLE "user" ADD COLUMN IF NOT EXISTS photo TEXT;
        END IF;
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users') THEN
          ALTER TABLE "users" ADD COLUMN IF NOT EXISTS photo TEXT;
        END IF;
      END $$;
    `);
    app.listen(PORT, () => {
      console.log(`[Oultra29] Server backend berjalan aman di port ${PORT} (mode: ${isProduction ? 'production' : 'development'})`);
    });
  } catch (err) {
    console.error('[Oultra29] Gagal menjalankan server:', err.message);
    process.exit(1);
  }
}

startServer();

// Oultra29 Graceful Shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n[Oultra29] Menerima sinyal ${signal}, menutup koneksi database...`);
  try {
    await prisma.$disconnect();
  } catch (_) {}
  process.exit(0);
};
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));




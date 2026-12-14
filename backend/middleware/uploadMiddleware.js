/**
 * Middleware Upload Foto Profil (Multer + Magic Bytes Guard) - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'uploads', 'profiles');

const detectImageFormat = (buf) => {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }
  // WebP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return '.webp';
  }
  return null;
};

const fileFilter = (req, file, cb) => {
  const originalName = String(file.originalname || '').toLowerCase();
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(originalName);

  // Tolak double-extension berbahaya (mis. shell.php.jpg, payload.html.png)
  if (/\.(php|phtml|phar|jsp|asp|aspx|exe|sh|bat|cmd|ps1|js|svg|html|htm)\./i.test(originalName)) {
    return cb(new Error('Nama file mengandung ekstensi ganda yang tidak diizinkan.'), false);
  }

  if (!allowedTypes.includes(file.mimetype) || !allowedExts.includes(ext)) {
    return cb(new Error('Format file foto harus berupa JPG, PNG, atau WebP.'), false);
  }

  cb(null, true);
};

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadProfilePhoto = {
  single: (fieldName) => (req, res, next) => {
    memoryUpload.single(fieldName)(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || 'Gagal mengunggah foto profil.',
        });
      }
      if (!req.file) {
        return next();
      }

      const verifiedExt = detectImageFormat(req.file.buffer);
      if (!verifiedExt) {
        return res.status(400).json({
          success: false,
          message: 'Konten file tidak valid. File bukan gambar JPG, PNG, atau WebP asli.',
        });
      }

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const userId = String(req.user?.id || 'user').replace(/[^a-zA-Z0-9_-]/g, '');
      const safeFilename = `profile-${userId}-${Date.now()}${verifiedExt}`;
      const targetPath = path.join(uploadDir, safeFilename);

      fs.writeFileSync(targetPath, req.file.buffer);
      req.file.filename = safeFilename;
      req.file.path = targetPath;
      next();
    });
  },
};

module.exports = { uploadProfilePhoto };

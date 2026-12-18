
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
 * Controller Auth - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const { PrismaClient } = require('@prisma/client');
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch {
  bcrypt = require('bcryptjs');
}
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const {
  checkLoginRateLimit,
  recordFailedLogin,
  clearFailedLogin,
  revokeToken,
} = require('../utils/sessionSecurity');
const { normalizeRoleKey, resolveUserTier } = require('../middleware/roleMiddleware'); // [Oultra29]
const {
  isMfaRequiredForTier,
  createMfaChallenge,
  verifyMfaChallenge,
} = require('../utils/mfaManager');

const prisma = new PrismaClient();
const { JWT_SECRET } = require('../config/jwtConfig');
const { recordAccessLog } = require('../utils/accessLogger'); // [Oultra29]






const formatUserResponse = (user) => {
    const role_key = normalizeRoleKey(user);
  const role_tier = resolveUserTier(user);
  return {
    id: user.id,
    nama_lengkap: user.nama_lengkap,
    nip: user.nip,
    whatsapp: user.no_handphone || '',
    no_handphone: user.no_handphone || '',
    jabatan_struktural: user.jabatan_struktural || '',
    jabatan_kegiatan: user.jabatan_kegiatan || '',
    sotk_id: user.sotk_id ?? null,
    role: role_key,
    role_key,
    role_tier,
    photo: user.photo || '',
  };
};

const issueSessionToken = (user, userData) => {
  return jwt.sign(
    {
      id: user.id,
      nip: user.nip,
      nama_lengkap: user.nama_lengkap,
      jabatan_kegiatan: user.jabatan_kegiatan || '',
      jabatan_struktural: user.jabatan_struktural || '',
      role: userData.role,
      role_tier: userData.role_tier,
      sotk_id: user.sotk_id ?? userData?.sotk_id ?? null,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// Helper hapus file foto lama dari folder uploads/profiles
const removeOldPhotoFile = (oldPhotoUrl) => {
  if (!oldPhotoUrl || !oldPhotoUrl.startsWith('/uploads/profiles/')) return;
  const fullPath = path.join(__dirname, '..', oldPhotoUrl);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (e) {
      console.warn('[Oultra29] Gagal menghapus file foto lama:', e.message);
    }
  }
};

// Fungsi Login User Menggunakan NIP & Password (+ Tantangan MFA 2 Langkah)
const login = async (req, res) => {
  try {
    const rawId = req.body?.nip ?? req.body?.username ?? req.body?.identifier ?? '';
    const nip = String(rawId).trim();
    const { password } = req.body;
    console.log('[Oultra29] Menerima request login untuk Username/NIP:', nip.replace(/[\r\n]/g, '').slice(0, 32));

    const rateCheck = checkLoginRateLimit(req, nip);
    if (rateCheck.blocked) {
      await recordAccessLog(req, { nip, event_type: 'BRUTE_FORCE_BLOCKED', severity: 'CRITICAL', is_illegal: true, status_code: 429, keterangan: 'Percobaan login paksa berulang (Brute Force / Rate Limit diblokir).' });
      return res.status(429).json({
        success: false,
        message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${rateCheck.remainingMin} menit.`,
      });
    }

    if (!nip || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/NIP dan password wajib diisi!',
      });
    }

    let user = await prisma.user.findUnique({
      where: { nip },
    });
    if (!user) {
      user = await prisma.user.findFirst({
        where: { nip: { equals: nip, mode: 'insensitive' } },
      });
    }

    if (!user) {
      recordFailedLogin(req, nip);
      await recordAccessLog(req, { nip, event_type: 'LOGIN_FAILED', severity: 'HIGH', is_illegal: true, status_code: 401, keterangan: 'Percobaan login dengan NIP tidak terdaftar.' });
      console.log('[Oultra29] Gagal: NIP tidak ditemukan di database.');
      return res.status(401).json({
        success: false,
        message: 'NIP atau password salah!',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      recordFailedLogin(req, nip);
      await recordAccessLog(req, { user_id: user.id, nip: user.nip, nama_lengkap: user.nama_lengkap, role_key: normalizeRoleKey(user), event_type: 'LOGIN_FAILED', severity: 'HIGH', is_illegal: true, status_code: 401, keterangan: 'Percobaan login gagal: kata sandi salah.' });
      console.log('[Oultra29] Gagal: Password tidak cocok.');
      return res.status(401).json({
        success: false,
        message: 'NIP atau password salah!',
      });
    }

    clearFailedLogin(req, nip);
    const userData = formatUserResponse(user);

    // Tahap 3 Keamanan: Verifikasi Identitas Multifaktor (MFA / OTP 6 Digit)
    if (isMfaRequiredForTier(userData.role_tier)) {
      const challenge = await createMfaChallenge(user, userData.role_tier);
      return res.status(200).json({
        success: true,
        mfa_required: true,
        challenge_id: challenge.challenge_id,
        destination: challenge.destination,
        expires_in_seconds: challenge.expires_in_seconds,
        message: 'Password terverifikasi. Masukkan 6 digit kode OTP untuk melanjutkan.',
      });
    }

    const token = issueSessionToken(user, userData);
    console.log('[Oultra29] Login sukses untuk NIP:', user.nip);
    await recordAccessLog(req, { user_id: user.id, nip: user.nip, nama_lengkap: user.nama_lengkap, role_key: userData.role_key, event_type: 'LOGIN_SUCCESS', severity: 'INFO', is_illegal: false, status_code: 200, keterangan: 'Login berhasil masuk ke sistem.' });

    return res.status(200).json({
      success: true,
      message: 'Login berhasil!',
      token,
      data: userData,
    });
  } catch (err) {
    console.error('[Oultra29] ERROR LOGIN EXCEPTION:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat login: ' + err.message,
    });
  }
};

// Fungsi Verifikasi OTP Langkah ke-2 (MFA)
const verifyOtp = async (req, res) => {
  try {
    const { challenge_id, otp } = req.body;
    if (!challenge_id || !otp) {
      return res.status(400).json({
        success: false,
        message: 'ID tantangan dan kode OTP 6 digit wajib diisi.',
      });
    }

    const check = verifyMfaChallenge(challenge_id, otp);
    if (!check.valid) {
      await recordAccessLog(req, { event_type: 'MFA_FAILED', severity: 'HIGH', is_illegal: true, status_code: 401, keterangan: 'Verifikasi kode OTP 2 langkah gagal: ' + check.message });
      return res.status(401).json({
        success: false,
        message: check.message,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(check.userId) },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Akun pengguna tidak ditemukan.',
      });
    }

    const userData = formatUserResponse(user);
    const token = issueSessionToken(user, userData);
    console.log('[Oultra29][MFA] Verifikasi OTP sukses untuk NIP:', user.nip);
    await recordAccessLog(req, { user_id: user.id, nip: user.nip, nama_lengkap: user.nama_lengkap, role_key: userData.role_key, event_type: 'LOGIN_SUCCESS', severity: 'INFO', is_illegal: false, status_code: 200, keterangan: 'Login & verifikasi OTP 2 langkah berhasil.' });

    return res.status(200).json({
      success: true,
      message: 'Verifikasi 2 langkah berhasil!',
      token,
      data: userData,
    });
  } catch (err) {
    console.error('[Oultra29][MFA] ERROR VERIFY OTP:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal memverifikasi kode OTP: ' + err.message,
    });
  }
};

// Fungsi Registrasi Akun (SuperAdmin -> PA / Admin Bidang; Admin Bidang -> KPA, PPK, PPTK, Staf Keuangan Bidang) [Oultra29]
const INTERNAL_BIDANG_ROLES = new Set(['KPA', 'PPK', 'PPTK', 'STAF_KEUANGAN']);

const register = async (req, res) => {
  try {
    const {
      nama_lengkap,
      nip,
      whatsapp,
      no_handphone,
      jabatan_struktural,
      jabatan_kegiatan,
      password,
      role,
    } = req.body;

    if (!nama_lengkap || !nip || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap, NIP, dan password wajib diisi!',
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter.',
      });
    }

    const actor = req.user || {};
    const actorRole = normalizeRoleKey(actor);
    const actorSotkId =
      Number.isInteger(Number(actor.sotk_id)) && Number(actor.sotk_id) > 0
        ? Number(actor.sotk_id)
        : null;

    if (actorRole !== 'SUPER_ADMIN' && actorRole !== 'ADMIN_BIDANG') {
      return res.status(403).json({
        success: false,
        message: 'Hanya SuperAdmin atau Admin Bidang yang berwenang membuat akun baru.',
      });
    }

    const rawRequestedRole = String(role || jabatan_kegiatan || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
    let targetRoleKey = '';

    if (actorRole === 'SUPER_ADMIN') {
      if (rawRequestedRole === 'PA') {
        targetRoleKey = 'PA';
      } else if (rawRequestedRole === 'ADMIN_BIDANG' || /admin\s*bidang/i.test(String(jabatan_kegiatan || role || ''))) {
        targetRoleKey = 'ADMIN_BIDANG';
      } else if (INTERNAL_BIDANG_ROLES.has(rawRequestedRole)) {
        targetRoleKey = rawRequestedRole;
      } else {
        targetRoleKey = 'ADMIN_BIDANG';
      }
    } else {
      // Admin Bidang hanya dapat membuat akun internal bidang: KPA, PPK, PPTK, atau Staf Keuangan Bidang [Oultra29]
      if (!actorSotkId) {
        return res.status(403).json({
          success: false,
          message: 'Akun Admin Bidang belum memiliki bidang (sotk_id) yang valid.',
        });
      }
      if (!INTERNAL_BIDANG_ROLES.has(rawRequestedRole)) {
        return res.status(403).json({
          success: false,
          message: 'Admin Bidang hanya dapat membuat akun KPA, PPK, PPTK, atau Staf Keuangan Bidang.',
        });
      }
      targetRoleKey = rawRequestedRole;
    }

    const rawSotkId = req.body?.sotk_id ?? req.body?.sotkId ?? req.body?.sotk?.id ?? null;
    const parsedRequestedSotkId = Number(rawSotkId);
    const cleanRequestedSotkId =
      Number.isInteger(parsedRequestedSotkId) && parsedRequestedSotkId > 0
        ? parsedRequestedSotkId
        : null;

    let finalSotkId = null;
    // [Oultra29] Akun PA (Kepala Dinas) bersifat lintas seluruh bidang (sotk_id = null)
    if (targetRoleKey === 'PA') {
      finalSotkId = null;
    } else if (actorRole === 'ADMIN_BIDANG') {
      if (cleanRequestedSotkId && cleanRequestedSotkId !== actorSotkId) {
        return res.status(403).json({
          success: false,
          message: 'Admin Bidang hanya dapat membuat akun pada bidangnya sendiri.',
        });
      }
      finalSotkId = actorSotkId;
    } else {
      finalSotkId = cleanRequestedSotkId;
      if (!finalSotkId) {
        return res.status(400).json({
          success: false,
          message: 'Bidang (sotk_id) wajib dipilih untuk akun Bidang.',
        });
      }
    }

    let sotkRecord = null;
    if (finalSotkId) {
      sotkRecord = await prisma.sotk.findUnique({ where: { id: finalSotkId } });
      if (!sotkRecord) {
        return res.status(404).json({
          success: false,
          message: 'Data bidang (SOTK) tidak ditemukan.',
        });
      }
    }

    const cleanNip = String(nip).trim();
    const userExist = await prisma.user.findUnique({
      where: { nip: cleanNip },
    });

    if (userExist) {
      return res.status(409).json({
        success: false,
        message: 'NIP sudah terdaftar.',
      });
    }

    const roleLabelMap = {
      PA: 'Pengguna Anggaran (PA)',
      ADMIN_BIDANG: 'Admin Bidang',
      KPA: 'Kuasa Pengguna Anggaran (KPA)',
      PPK: 'Pejabat Pembuat Komitmen (PPK)',
      PPTK: 'Pejabat Pelaksana Teknis Kegiatan (PPTK)',
      STAF_KEUANGAN: 'Staf Keuangan Bidang',
    };

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const created = await prisma.user.create({
      data: {
        nama_lengkap: String(nama_lengkap).trim(),
        nip: cleanNip,
        no_handphone: whatsapp || no_handphone || '',
        jabatan_struktural: jabatan_struktural ? String(jabatan_struktural).trim() : null,
        jabatan_kegiatan: jabatan_kegiatan ? String(jabatan_kegiatan).trim() : roleLabelMap[targetRoleKey],
        password: hashedPassword,
        ...(finalSotkId ? { sotk_id: finalSotkId } : {}),
      },
    });

    console.log(`[Oultra29] Akun ${targetRoleKey} dibuat (ID ${created.id}, SOTK ${finalSotkId || 'ALL'})`);

    return res.status(201).json({
      success: true,
      message: 'Akun berhasil dibuat!',
      data: {
        ...formatUserResponse(created),
        sotk_nama: sotkRecord?.nama || null,
        sotk_kode: sotkRecord?.kode || null,
      },
    });
  } catch (err) {
    console.error('[Oultra29] ERROR REGISTER:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server: ' + err.message,
    });
  }
};

// Fungsi Upload & Simpan Foto Profil Pengguna
const updatePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File foto tidak ditemukan.',
      });
    }

    const userId = Number(req.user.id);
    const oldUser = await prisma.user.findUnique({ where: { id: userId } });
    if (oldUser) {
      removeOldPhotoFile(oldUser.photo);
    }

    const photoPath = `/uploads/profiles/${req.file.filename}`;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { photo: photoPath },
    });

    const formatted = formatUserResponse(updated);
    console.log('[Oultra29] Foto profil berhasil diperbarui untuk user ID:', userId);

    return res.status(200).json({
      success: true,
      message: 'Foto profil berhasil diperbarui!',
      photo: photoPath,
      data: formatted,
      user: formatted,
    });
  } catch (err) {
    console.error('[Oultra29] ERROR UPDATE PHOTO:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan foto profil: ' + err.message,
    });
  }
};

// Fungsi Update Biodata & Hapus Foto Profil
const updateProfile = async (req, res) => {
  try {
    const userId = Number(req.user.id);
    const {
      nama_lengkap,
      nip,
      whatsapp,
      no_wa,
      no_handphone,
      jabatan_struktural,
      jabatan_kegiatan,
      photo,
      foto,
    } = req.body;

    const current = await prisma.user.findUnique({ where: { id: userId } });
    if (!current) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const nextNama = nama_lengkap !== undefined ? nama_lengkap : current.nama_lengkap;
    const nextNip = nip !== undefined ? String(nip).trim() : current.nip;
    const nextWa =
      whatsapp !== undefined
        ? whatsapp
        : no_wa !== undefined
        ? no_wa
        : no_handphone !== undefined
        ? no_handphone
        : current.no_handphone;

    let nextPhoto = current.photo || '';
    if (photo !== undefined || foto !== undefined) {
      const incomingPhoto = photo !== undefined ? photo : foto;
      if (incomingPhoto === '' && current.photo) {
        removeOldPhotoFile(current.photo);
      }
      nextPhoto = incomingPhoto;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        nama_lengkap: nextNama,
        nip: nextNip,
        no_handphone: nextWa,
        jabatan_struktural:
          jabatan_struktural !== undefined ? jabatan_struktural : current.jabatan_struktural,
        jabatan_kegiatan:
          jabatan_kegiatan !== undefined ? jabatan_kegiatan : current.jabatan_kegiatan,
        photo: nextPhoto,
      },
    });

    const formatted = formatUserResponse(updated);

    return res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui!',
      data: formatted,
      user: formatted,
    });
  } catch (err) {
    console.error('[Oultra29] ERROR UPDATE PROFILE:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil: ' + err.message,
    });
  }
};

// Fungsi Ubah Kata Sandi Pengguna (Sekaligus Cabut Token Aktif)
const changePassword = async (req, res) => {
  try {
    const userId = Number(req.user.id);
    const { passwordLama, passwordBaru, oldPassword, newPassword } = req.body;
    const lama = passwordLama || oldPassword;
    const baru = passwordBaru || newPassword;

    if (!lama || !baru) {
      return res.status(400).json({
        success: false,
        message: 'Password lama dan password baru wajib diisi.',
      });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const isValid = await bcrypt.compare(lama, user.password);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Password lama tidak sesuai.',
      });
    }

    const hashed = await bcrypt.hash(baru, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    if (req.token) {
      revokeToken(req.token, req.user?.exp);
    }

    return res.status(200).json({
      success: true,
      message: 'Kata sandi berhasil diperbarui! Silakan login ulang dengan kata sandi baru.',
    });
  } catch (err) {
    console.error('[Oultra29] ERROR CHANGE PASSWORD:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengubah kata sandi: ' + err.message,
    });
  }
};

// Fungsi Logout & Cabut Token Aktif
const logout = async (req, res) => {
  try {
    if (req.token) {
      revokeToken(req.token, req.user?.exp);
    }
    return res.status(200).json({
      success: true,
      message: 'Logout berhasil. Sesi Anda telah diamankan.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses logout: ' + err.message,
    });
  }
};

module.exports = {
  login,
  verifyOtp,
  logout,
  register,
  updatePhoto,
  updateProfile,
  changePassword,
};




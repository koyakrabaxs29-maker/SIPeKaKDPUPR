/**
 * Manajemen Verifikasi Multifaktor (MFA / OTP 2 Langkah) - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000; // Berlaku 5 menit
const MAX_OTP_ATTEMPTS = 3;
const pendingChallenges = new Map();

// Pembersihan otomatis tantangan OTP yang kedaluwarsa
setInterval(() => {
  const now = Date.now();
  for (const [id, item] of pendingChallenges.entries()) {
    if (now > item.expiresAt) {
      pendingChallenges.delete(id);
    }
  }
}, 5 * 60 * 1000).unref();

const isMfaRequiredForTier = (tier) => {
  const mode = String(process.env.ENABLE_MFA || 'true').trim().toLowerCase();
  if (mode === 'false' || mode === '0' || mode === 'off') return false;
  if (mode === 'all') return true;
  // Default ('true'): Wajib MFA untuk Pejabat Penandatangan & Administrator (Tier 1 & Tier 2)
  return tier === 'ADMIN_KPA' || tier === 'PEJABAT_TEKNIS_KEUANGAN';
};

const maskPhone = (phone = '') => {
  const clean = String(phone).replace(/\D/g, '');
  if (clean.length < 6) return 'Nomor Terdaftar / Log Server';
  return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
};

const dispatchOtpNotification = async (user, otpCode) => {
  const phone = String(user.no_handphone || '').trim();
  const waGatewayUrl = String(process.env.WA_GATEWAY_URL || '').trim();
  const waGatewayToken = String(process.env.WA_GATEWAY_TOKEN || '').trim();

  console.log(
    `[Oultra29][MFA] Kode OTP Login SIPeKaK untuk ${user.nama_lengkap} (NIP: ${user.nip}): ${otpCode} (Berlaku 5 menit)`
  );

  if (waGatewayUrl && phone) {
    try {
      await fetch(waGatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(waGatewayToken ? { Authorization: `Bearer ${waGatewayToken}` } : {}),
        },
        body: JSON.stringify({
          target: phone,
          phone,
          message: `*SIPeKaK Bidang SDA DPUPR Karimun*\nKode Verifikasi (OTP) login Anda: *${otpCode}*\nBerlaku 5 menit. Jangan berikan kode ini kepada siapa pun.`,
        }),
      });
    } catch (err) {
      console.warn('[Oultra29][MFA] Gagal mengirim OTP ke WA Gateway:', err.message);
    }
  }
};

const createMfaChallenge = async (user, tier) => {
  const challengeId = crypto.randomUUID();
  const otpCode = String(crypto.randomInt(100000, 999999));

  pendingChallenges.set(challengeId, {
    userId: user.id,
    nip: user.nip,
    tier,
    otpCode,
    attempts: 0,
    expiresAt: Date.now() + OTP_TTL_MS,
  });

  await dispatchOtpNotification(user, otpCode);

  return {
    mfa_required: true,
    challenge_id: challengeId,
    destination: maskPhone(user.no_handphone),
    expires_in_seconds: 300,
  };
};

const verifyMfaChallenge = (challengeId, inputOtp) => {
  const entry = pendingChallenges.get(String(challengeId || '').trim());
  if (!entry) {
    return { valid: false, message: 'Sesi verifikasi OTP tidak ditemukan atau sudah kedaluwarsa. Silakan login ulang.' };
  }

  if (Date.now() > entry.expiresAt) {
    pendingChallenges.delete(challengeId);
    return { valid: false, message: 'Kode OTP telah kedaluwarsa (melebihi 5 menit). Silakan login ulang.' };
  }

  const cleanOtp = String(inputOtp || '').trim();
  if (entry.otpCode !== cleanOtp) {
    entry.attempts += 1;
    if (entry.attempts >= MAX_OTP_ATTEMPTS) {
      pendingChallenges.delete(challengeId);
      return { valid: false, message: 'Terlalu banyak percobaan OTP salah (3x). Silakan login kembali.' };
    }
    pendingChallenges.set(challengeId, entry);
    return {
      valid: false,
      message: `Kode OTP tidak sesuai. Sisa percobaan: ${MAX_OTP_ATTEMPTS - entry.attempts}x.`,
    };
  }

  pendingChallenges.delete(challengeId);
  return { valid: true, userId: entry.userId, tier: entry.tier };
};

module.exports = {
  isMfaRequiredForTier,
  createMfaChallenge,
  verifyMfaChallenge,
};

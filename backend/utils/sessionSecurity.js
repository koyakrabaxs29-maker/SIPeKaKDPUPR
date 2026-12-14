/**
 * Keamanan Sesi & Anti Brute-Force Login - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

const failedAttempts = new Map();
const revokedTokens = new Map();

// Pembersihan berkala setiap 10 menit agar memori server tetap ringan
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of failedAttempts.entries()) {
    if (now - entry.firstAttemptAt > WINDOW_MS) {
      failedAttempts.delete(key);
    }
  }
  for (const [token, expMs] of revokedTokens.entries()) {
    if (now > expMs) {
      revokedTokens.delete(token);
    }
  }
}, 10 * 60 * 1000).unref();

const getAttemptKey = (req, nip = '') => {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown';
  return `${ip}::${String(nip).trim()}`;
};

const checkLoginRateLimit = (req, nip = '') => {
  const key = getAttemptKey(req, nip);
  const entry = failedAttempts.get(key);
  if (!entry) return { blocked: false };

  const elapsed = Date.now() - entry.firstAttemptAt;
  if (elapsed > WINDOW_MS) {
    failedAttempts.delete(key);
    return { blocked: false };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const remainingMin = Math.ceil((WINDOW_MS - elapsed) / 60000);
    return { blocked: true, remainingMin };
  }

  return { blocked: false };
};

const recordFailedLogin = (req, nip = '') => {
  const key = getAttemptKey(req, nip);
  const now = Date.now();
  const entry = failedAttempts.get(key);

  if (!entry || now - entry.firstAttemptAt > WINDOW_MS) {
    failedAttempts.set(key, { count: 1, firstAttemptAt: now });
  } else {
    entry.count += 1;
    failedAttempts.set(key, entry);
  }
};

const clearFailedLogin = (req, nip = '') => {
  const key = getAttemptKey(req, nip);
  failedAttempts.delete(key);
};

const revokeToken = (token, expUnixSec = null) => {
  if (!token) return;
  const expMs = expUnixSec ? expUnixSec * 1000 : Date.now() + 24 * 60 * 60 * 1000;
  revokedTokens.set(token, expMs);
};

const isTokenRevoked = (token) => {
  if (!token) return false;
  const expMs = revokedTokens.get(token);
  if (!expMs) return false;
  if (Date.now() > expMs) {
    revokedTokens.delete(token);
    return false;
  }
  return true;
};

module.exports = {
  checkLoginRateLimit,
  recordFailedLogin,
  clearFailedLogin,
  revokeToken,
  isTokenRevoked,
};

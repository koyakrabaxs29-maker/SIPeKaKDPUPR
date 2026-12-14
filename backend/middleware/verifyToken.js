/**
- Middleware Verifikasi JWT Token - SIPeKaK SDA DPUPR Karimun
- Developer ID / Signature: Oultra29
 */
const jwt = require('jsonwebtoken');
const { isTokenRevoked } = require('../utils/sessionSecurity');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token || token === 'null' || token === 'undefined') {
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
    return res.status(401).json({
      success: false,
      message: 'Sesi login telah berakhir atau token tidak valid.'
    });
  }
};

module.exports = verifyToken;


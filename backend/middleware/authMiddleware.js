const { JWT_SECRET } = require('../config/jwtConfig');
const jwt = require('jsonwebtoken');

const verifyInternalStaff = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ status: 'error', message: 'Akses ditolak. Token autentikasi internal tidak ditemukan.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ status: 'error', message: 'Token tidak valid atau kedaluwarsa.' });
        }
        req.user = user;
        next();
    });
};

// PASTIKAN BARIS INI ADA DAN BENAR:
module.exports = { verifyInternalStaff };

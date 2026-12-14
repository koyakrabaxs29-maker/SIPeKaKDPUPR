/**
 * Routes Auth - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { authorizeWriteTiers } = require('../middleware/roleMiddleware');
const { uploadProfilePhoto } = require('../middleware/uploadMiddleware');
const {
  login,
  verifyOtp,
  logout,
  register,
  updatePhoto,
  updateProfile,
  changePassword,
} = require('../controllers/authController');

router.post('/login', login);
router.post('/verify-otp', verifyOtp);
router.post('/logout', verifyToken, logout);
router.post('/register', verifyToken, authorizeWriteTiers('ADMIN_KPA'), register);

// Rute Profil & Keamanan Akun (Terproteksi JWT)
router.post('/photo', verifyToken, uploadProfilePhoto.single('photo'), updatePhoto);
router.put('/profile', verifyToken, updateProfile);
router.put('/change-password', verifyToken, changePassword);
router.post('/change-password', verifyToken, changePassword);

module.exports = router;




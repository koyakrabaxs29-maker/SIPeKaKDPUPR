/**
 * Routes Kegiatan - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { authorizeWriteTiers, resolveUserTier } = require('../middleware/roleMiddleware');
const {
  createKegiatan,
  getKegiatan,
  getKegiatanById,
  updateKegiatan,
  deleteKegiatan,
  bulkDeleteKegiatan
} = require('../controllers/kegiatanController');

// [Oultra29] Verifikasi token wajib berjalan lebih dulu sebelum RBAC & isolasi SOTK
router.use(verifyToken);

// [Oultra29] Helper isolasi SOTK & deteksi akses pimpinan/oversight/superadmin
const __oultraResolveSotkId = (req) => {
  const raw = req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.user?.sotk?.id;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const __oultraIsPrivilegedOversight = (req) => {
  const user = req?.user || {};
  const tier = resolveUserTier(user);
  const combinedText = [
    user.role,
    user.jabatan_kegiatan,
    user.jabatan_struktural,
    tier,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  const nip = String(user.nip || '').trim();
  const superNips = String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    superNips.includes(nip) ||
    /SUPER_ADMIN|SUPERADMIN|ADMIN_PUSAT|ADMIN_DPUPR|KEPALA_DINAS|KEPALA DINAS|KADIS|PENGGUNA ANGGARAN|PA/.test(combinedText)
  );
};

router.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next();
  const sotkId = __oultraResolveSotkId(req);
  const privileged = __oultraIsPrivilegedOversight(req);
  req.isPrivilegedOversight = privileged;
  if (!privileged && !sotkId) {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak [Oultra29]: SOTK pengguna tidak terdeteksi untuk isolasi data.'
    });
  }
  return next();
});

// [Oultra29] Batasi operasi tulis setelah verifikasi token dan validasi SOTK
router.use(['POST', 'PUT', 'PATCH', 'DELETE'], authorizeWriteTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN'));

router.get('/', getKegiatan);
router.post('/bulk-delete', bulkDeleteKegiatan);
router.get('/:id', getKegiatanById);
router.post('/', createKegiatan);
router.put('/:id', updateKegiatan);
router.patch('/:id', updateKegiatan);
router.delete('/:id', deleteKegiatan);

module.exports = router;

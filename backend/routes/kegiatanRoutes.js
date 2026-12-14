/**
- Routes Kegiatan - SIPeKaK SDA DPUPR Karimun
- Developer ID / Signature: Oultra29
 */
const express = require('express');
const router = express.Router();
const { authorizeWriteTiers } = require('../middleware/roleMiddleware');
router.use(authorizeWriteTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN'));
const verifyToken = require('../middleware/verifyToken');
router.use(verifyToken);
const {
  createKegiatan,
  getKegiatan,
  getKegiatanById,
  updateKegiatan,
  deleteKegiatan,
  bulkDeleteKegiatan
} = require('../controllers/kegiatanController');

router.get('/', getKegiatan);
router.post('/bulk-delete', bulkDeleteKegiatan);
router.get('/:id', getKegiatanById);
router.post('/', createKegiatan);
router.put('/:id', updateKegiatan);
router.patch('/:id', updateKegiatan);
router.delete('/:id', deleteKegiatan);


// [Oultra29] Helper isolasi SOTK otomatis untuk rute yang belum memiliki guard sotk_id
const __oultraResolveSotkId = (req) => {
  const raw = req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.user?.sotk?.id;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const __oultraIsSuperAdmin = (req) => {
  const role = String(req?.user?.role || req?.user?.jabatan_kegiatan || '').toUpperCase();
  const nip = String(req?.user?.nip || '').trim();
  const superNips = String(process.env.SUPERADMIN_NIPS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return superNips.includes(nip) || /SUPER_ADMIN|ADMIN_PUSAT|ADMIN_DPUPR/.test(role);
};

router.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next();
  const sotkId = __oultraResolveSotkId(req);
  const superAdmin = __oultraIsSuperAdmin(req);
  if (!superAdmin && !sotkId) {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak [Oultra29]: SOTK pengguna tidak terdeteksi untuk isolasi data.',
    });
  }
  req.actorSotkId = sotkId;
  req.isSuperAdminSotk = superAdmin;
  return next();
});

module.exports = router;



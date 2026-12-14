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

module.exports = router;



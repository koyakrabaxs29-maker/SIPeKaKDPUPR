/**
 * Berita Acara & Kwitansi Routes - SIPeKaK SDA DPUPR Karimun
 * Developer ID: Oultra29
 */
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const oultraGuard = require('../core/oultra_guard');
const { DOC_STATUS, addFlag } = require('../utils/bitwiseFlags');
const { verifyInternalStaff } = require('../middleware/authMiddleware');

const resolveActorSotkId = async (req) => {
  const direct = Number(req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.user?.sotk?.id);
  if (Number.isInteger(direct) && direct > 0) return direct;

  const userId = Number(req?.user?.id);
  if (Number.isInteger(userId) && userId > 0) {
    const res = await db.query('SELECT sotk_id FROM "user" WHERE id = $1 LIMIT 1', [userId]);
    const fromDb = Number(res.rows?.[0]?.sotk_id);
    if (Number.isInteger(fromDb) && fromDb > 0) return fromDb;
  }
  return null;
};

const isSuperAdminWithoutSotk = (req, actorSotkId) => {
  const role = String(req?.user?.role || req?.user?.jabatan_kegiatan || '').toUpperCase();
  const nip = String(req?.user?.nip || '').trim();
  const superNips = String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return !actorSotkId && (superNips.includes(nip) || /SUPER_ADMIN|ADMIN_PUSAT|ADMIN_DPUPR/.test(role));
};

// 1. Endpoint GET Berita Acara terisolasi per SOTK
router.get('/berita-acara', verifyInternalStaff, async (req, res) => {
  try {
    oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);

    if (!unrestricted && !actorSotkId) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak [Oultra29]: akun tidak memiliki SOTK aktif.',
      });
    }

    const result = unrestricted
      ? await db.query('SELECT ba.* FROM berita_acara ba ORDER BY ba.id DESC;')
      : await db.query(
          `SELECT ba.*
           FROM berita_acara ba
           INNER JOIN kegiatan k ON k.id = ba.kegiatan_id
           WHERE k.sotk_id = $1::integer
           ORDER BY ba.id DESC;`,
          [actorSotkId]
        );

    return res.status(200).json({
      status: 'success',
      developer_id: oultraGuard.getSignature(),
      total: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', detail: error.message });
  }
});

// 2. Endpoint POST Berita Acara terisolasi per SOTK
router.post('/berita-acara', verifyInternalStaff, async (req, res) => {
  try {
    oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);

    if (!unrestricted && !actorSotkId) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak [Oultra29]: akun tidak memiliki SOTK aktif.',
      });
    }

    const { nomor_ba, jenis_ba, kegiatan_id, uraian_pekerjaan, nilai_kontrak } = req.body || {};
    const parsedKegiatanId = Number(kegiatan_id);

    if (!nomor_ba || !jenis_ba || !Number.isInteger(parsedKegiatanId) || parsedKegiatanId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor BA, jenis BA, dan ID Kegiatan valid wajib diisi.',
      });
    }

    const kegRes = await db.query('SELECT id, sotk_id FROM kegiatan WHERE id = $1 LIMIT 1', [parsedKegiatanId]);
    if (kegRes.rowCount === 0) {
      return res.status(404).json({ status: 'error', message: 'Kegiatan rujukan tidak ditemukan.' });
    }
    const ownerSotkId = Number(kegRes.rows[0].sotk_id);
    if (!unrestricted && ownerSotkId !== actorSotkId) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak [Oultra29]: kegiatan berada di luar SOTK Anda.',
      });
    }

    const documentStatusBit = DOC_STATUS.DRAFT;
    const queryText = `
      INSERT INTO berita_acara (nomor_ba, jenis_ba, kegiatan_id, uraian_pekerjaan, nilai_kontrak, status_flag, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *;
    `;
    const values = [nomor_ba, jenis_ba, parsedKegiatanId, uraian_pekerjaan, nilai_kontrak || 0, documentStatusBit];
    const result = await db.query(queryText, values);

    return res.status(201).json({
      status: 'success',
      message: 'Berita acara berhasil disimpan.',
      developer_id: oultraGuard.getSignature(),
      data: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ status: 'error', message: 'Nomor Berita Acara sudah terdaftar.' });
    }
    return res.status(500).json({ status: 'error', detail: error.message });
  }
});

// 3. Endpoint PUT Update Status Berita Acara (Bitwise) terisolasi per SOTK
router.put('/berita-acara/:id/status', verifyInternalStaff, async (req, res) => {
  try {
    oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ status: 'error', message: 'ID berita acara tidak valid.' });
    }

    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);
    if (!unrestricted && !actorSotkId) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak [Oultra29]: akun tidak memiliki SOTK aktif.',
      });
    }

    const { action_flag } = req.body || {};
    const check = await db.query(
      `SELECT ba.*, k.sotk_id AS kegiatan_sotk_id
       FROM berita_acara ba
       LEFT JOIN kegiatan k ON k.id = ba.kegiatan_id
       WHERE ba.id = $1
       LIMIT 1`,
      [id]
    );
    if (check.rowCount === 0) {
      return res.status(404).json({ status: 'error', message: 'Dokumen berita acara tidak ditemukan.' });
    }

    const ownerSotkId = Number(check.rows[0].kegiatan_sotk_id);
    if (!unrestricted && (!ownerSotkId || ownerSotkId !== actorSotkId)) {
      return res.status(403).json({
        status: 'error',
        message: 'Akses ditolak [Oultra29]: dokumen berada di luar SOTK Anda.',
      });
    }

    let currentFlag = Number(check.rows[0].status_flag || 0);
    if (action_flag === 'VERIFY') currentFlag = addFlag(currentFlag, DOC_STATUS.VERIFIED);
    else if (action_flag === 'APPROVE') currentFlag = addFlag(currentFlag, DOC_STATUS.APPROVED);
    else if (action_flag === 'LOCK') currentFlag = addFlag(currentFlag, DOC_STATUS.LOCKED);

    const updateQuery = `UPDATE berita_acara SET status_flag = $1, updated_at = NOW() WHERE id = $2 RETURNING *;`;
    const updateResult = await db.query(updateQuery, [currentFlag, id]);

    return res.status(200).json({
      status: 'success',
      message: 'Status bitwise dokumen berhasil diperbarui.',
      developer_id: oultraGuard.getSignature(),
      data: updateResult.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', detail: error.message });
  }
});

// 4. Endpoint POST Kwitansi
router.post('/kwitansi', verifyInternalStaff, async (req, res) => {
  try {
    oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
    const { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi } = req.body || {};

    if (!nomor_kwitansi || !jumlah_bayar) {
      return res.status(400).json({ status: 'error', message: 'Nomor kwitansi dan jumlah bayar wajib diisi.' });
    }

    return res.status(201).json({
      status: 'success',
      message: `Kwitansi model [${model_kwitansi || 'Standard'}] berhasil dicetak.`,
      developer_id: oultraGuard.getSignature(),
      data: { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi },
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', detail: error.message });
  }
});

module.exports = router;
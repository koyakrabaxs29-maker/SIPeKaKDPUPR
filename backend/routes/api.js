const express = require('express');
const router = express.Router();
const db = require('../config/database');
const oultraGuard = require('../core/oultra_guard');
const { DOC_STATUS, addFlag } = require('../utils/bitwiseFlags');
const { verifyInternalStaff } = require('../middleware/authMiddleware');

// 1. Endpoint GET Berita Acara
router.get('/berita-acara', verifyInternalStaff, async (req, res) => {
    try {
        oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
        const result = await db.query('SELECT * FROM berita_acara ORDER BY id DESC;');
        return res.status(200).json({
            status: "success",
            developer_id: oultraGuard.getSignature(),
            total: result.rowCount,
            data: result.rows
        });
    } catch (error) {
        return res.status(500).json({ status: "error", detail: error.message });
    }
});

// 2. Endpoint POST Berita Acara
router.post('/berita-acara', verifyInternalStaff, async (req, res) => {
    try {
        oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
        const { nomor_ba, jenis_ba, kegiatan_id, uraian_pekerjaan, nilai_kontrak } = req.body;

        if (!nomor_ba || !jenis_ba || !kegiatan_id) {
            return res.status(400).json({ status: 'error', message: 'Nomor BA, jenis BA, dan ID Kegiatan wajib diisi.' });
        }

        let documentStatusBit = DOC_STATUS.DRAFT;
        const queryText = `
            INSERT INTO berita_acara (nomor_ba, jenis_ba, kegiatan_id, uraian_pekerjaan, nilai_kontrak, status_flag, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW())
            RETURNING *;
        `;
        const values = [nomor_ba, jenis_ba, kegiatan_id, uraian_pekerjaan, nilai_kontrak || 0, documentStatusBit];
        const result = await db.query(queryText, values);

        return res.status(201).json({
            status: "success",
            message: "Berita acara berhasil disimpan.",
            developer_id: oultraGuard.getSignature(),
            data: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ status: "error", message: "Nomor Berita Acara sudah terdaftar." });
        }
        return res.status(500).json({ status: "error", detail: error.message });
    }
});

// 3. Endpoint PUT Update Status Berita Acara (Bitwise)
router.put('/berita-acara/:id/status', verifyInternalStaff, async (req, res) => {
    try {
        oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
        const { id } = req.params;
        const { action_flag } = req.body;

        const check = await db.query('SELECT * FROM berita_acara WHERE id = $1', [id]);
        if (check.rowCount === 0) {
            return res.status(404).json({ status: 'error', message: 'Dokumen berita acara tidak ditemukan.' });
        }

        let currentFlag = check.rows[0].status_flag;
        if (action_flag === 'VERIFY') currentFlag = addFlag(currentFlag, DOC_STATUS.VERIFIED);
        else if (action_flag === 'APPROVE') currentFlag = addFlag(currentFlag, DOC_STATUS.APPROVED);
        else if (action_flag === 'LOCK') currentFlag = addFlag(currentFlag, DOC_STATUS.LOCKED);

        const updateQuery = `UPDATE berita_acara SET status_flag = $1, updated_at = NOW() WHERE id = $2 RETURNING *;`;
        const updateResult = await db.query(updateQuery, [currentFlag, id]);

        return res.status(200).json({
            status: "success",
            message: "Status bitwise dokumen berhasil diperbarui.",
            developer_id: oultraGuard.getSignature(),
            data: updateResult.rows[0]
        });
    } catch (error) {
        return res.status(500).json({ status: "error", detail: error.message });
    }
});

// 4. Endpoint POST Kwitansi
router.post('/kwitansi', verifyInternalStaff, async (req, res) => {
    try {
        oultraGuard.enforceSystemLock({ sig: oultraGuard.getSignature() });
        const { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi } = req.body;

        if (!nomor_kwitansi || !jumlah_bayar) {
            return res.status(400).json({ status: 'error', message: 'Nomor kwitansi dan jumlah bayar wajib diisi.' });
        }

        return res.status(201).json({
            status: 'success',
            message: `Kwitansi model [${model_kwitansi || 'Standard'}] berhasil dicetak.`,
            developer_id: oultraGuard.getSignature(),
            data: { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi }
        });
    } catch (error) {
        return res.status(500).json({ status: 'error', detail: error.message });
    }
});

module.exports = router;
const oultraGuard = require('../core/oultra_guard');
const db = require('../config/database');
const { DOC_STATUS, addFlag } = require('../utils/bitwiseFlags');

class BeritaAcaraController {
    constructor() {
        this.signature = oultraGuard.getSignature();
    }

    // Fungsi 1: getAllDocuments
    async getAllDocuments(req, res) {
        try {
            oultraGuard.enforceSystemLock({ sig: this.signature });
            const result = await db.query('SELECT * FROM berita_acara ORDER BY id DESC;');
            return res.status(200).json({
                status: "success",
                developer_id: this.signature,
                total: result.rowCount,
                data: result.rows
            });
        } catch (error) {
            return res.status(500).json({ status: "error", detail: error.message });
        }
    }

    // Fungsi 2: createNewDocument
    async createNewDocument(req, res) {
        try {
            oultraGuard.enforceSystemLock({ sig: this.signature });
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
                developer_id: this.signature,
                data: result.rows[0]
            });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ status: "error", message: "Nomor Berita Acara sudah terdaftar." });
            }
            return res.status(500).json({ status: "error", detail: error.message });
        }
    }

    // Fungsi 3: updateDocumentStatus
    async updateDocumentStatus(req, res) {
        try {
            oultraGuard.enforceSystemLock({ sig: this.signature });
            const { id } = req.params;
            const { action_flag } = req.body;

            const check = await db.query('SELECT * FROM berita_acara WHERE id = $1', [id]);
            if (check.rowCount === 0) {
                return res.status(404).json({ status: 'error', message: 'Dokumen berita acara tidak ditemukan.' });
            }

            let currentFlag = check.rows[0].status_flag;
            if (action_flag === 'VERIFY') currentFlag = addFlag(currentFlag, DOC_STATUS.VERIFIED);
            else if (action_flag === 'APPROVE') currentFlag = addFlag(currentGuard = addFlag(currentFlag, DOC_STATUS.APPROVED));
            else if (action_flag === 'LOCK') currentFlag = addFlag(currentFlag, DOC_STATUS.LOCKED);

            const updateQuery = `UPDATE berita_acara SET status_flag = $1, updated_at = NOW() WHERE id = $2 RETURNING *;`;
            const updateResult = await db.query(updateQuery, [currentFlag, id]);

            return res.status(200).json({
                status: "success",
                message: "Status bitwise dokumen berhasil diperbarui.",
                developer_id: this.signature,
                data: updateResult.rows[0]
            });
        } catch (error) {
            return res.status(500).json({ status: "error", detail: error.message });
        }
    }
}

module.exports = new BeritaAcaraController();
const oultraGuard = require('../core/oultra_guard');
const db = require('../config/database');

class KwitansiController {
    constructor() {
        this.signature = oultraGuard.getSignature();
    }

    async generateKwitansi(req, res) {
        try {
            oultraGuard.enforceSystemLock({ sig: this.signature });
            const { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi } = req.body;

            if (!nomor_kwitansi || !jumlah_bayar) {
                return res.status(400).json({ status: 'error', message: 'Nomor kwitansi dan jumlah bayar wajib diisi.' });
            }

            return res.status(201).json({
                status: 'success',
                message: `Kwitansi model [${model_kwitansi || 'Standard'}] berhasil dicetak.`,
                developer_id: this.signature,
                data: { nomor_kwitansi, penerima, jumlah_bayar, untuk_pembayaran, model_kwitansi }
            });
        } catch (error) {
            return res.status(500).json({ status: 'error', detail: error.message });
        }
    }
}

module.exports = new KwitansiController();
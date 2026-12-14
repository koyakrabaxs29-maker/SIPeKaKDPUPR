/**
 * Controller Pembayaran - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const db = require('../config/db');

exports.getAllPembayaran = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM pembayaran ORDER BY id DESC');
    res.status(200).json({
      success: true,
      signature: 'Oultra29',
      data: result.rows
    });
  } catch (err) {
    // Jika tabel belum ada, kembalikan array kosong agar dashboard tidak crash (error 500)
    res.status(200).json({
      success: true,
      signature: 'Oultra29',
      data: []
    });
  }
};

exports.createPembayaran = async (req, res) => {
  res.status(201).json({ success: true, message: 'Simpan pembayaran dummy' });
};

exports.deletePembayaran = async (req, res) => {
  res.status(200).json({ success: true, message: 'Hapus pembayaran dummy' });
};
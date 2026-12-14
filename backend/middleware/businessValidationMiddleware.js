/**
 * Middleware Validasi Logika Bisnis Keuangan & Progres Fisik - SIPeKaK SDA DPUPR Karimun
 * Developer ID / Signature: Oultra29
 */
const validateBusinessPayload = (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) {
    return next();
  }

  const body = req.body || {};
  const numericChecks = [
    { key: 'nilai_pembayaran', min: 0, max: 1e15, label: 'Nilai pembayaran' },
    { key: 'nilai', min: 0, max: 1e15, label: 'Nilai transaksi' },
    { key: 'persentase_bayar', min: 0, max: 100, label: 'Persentase pembayaran' },
    { key: 'realisasi_fisik', min: 0, max: 100, label: 'Realisasi fisik (%)' },
    { key: 'persentase_fisik', min: 0, max: 100, label: 'Persentase fisik (%)' },
    { key: 'realisasi_keuangan', min: 0, max: 1e15, label: 'Realisasi keuangan' },
    { key: 'pagu_anggaran', min: 0, max: 1e15, label: 'Pagu anggaran' },
    { key: 'anggaran_total', min: 0, max: 1e15, label: 'Anggaran total' },
    { key: 'anggaran_terserap', min: 0, max: 1e15, label: 'Anggaran terserap' },
  ];

  for (const rule of numericChecks) {
    if (body[rule.key] !== undefined && body[rule.key] !== null && body[rule.key] !== '') {
      const val = Number(body[rule.key]);
      if (!Number.isFinite(val) || val < rule.min || val > rule.max) {
        return res.status(400).json({
          success: false,
          message: `Validasi bisnis ditolak: ${rule.label} harus berada dalam rentang ${rule.min} sampai ${rule.max}.`,
        });
      }
    }
  }

  next();
};

module.exports = { validateBusinessPayload };

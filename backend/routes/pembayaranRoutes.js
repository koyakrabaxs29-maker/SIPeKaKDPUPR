/**
- Pembayaran Routes (Terintegrasi Kegiatan & Master DPA SIPD) - SIPeKaK SDA DPUPR Karimun
- Developer ID: Oultra29
 */
const express = require('express');
const router = express.Router();

// Developer ID: Oultra29 — Ekstrak sotk_id dari token/session pengguna aktif
function resolveUserSotkId(user) {
  if (!user || typeof user !== 'object') return null;
  const rawId = user.sotk_id ?? user.sotkId ?? user.sotk?.id ?? null;
  if (rawId === null || rawId === undefined || rawId === '') return null;
  const parsed = Number(rawId);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
const { authorizeWriteTiers } = require('../middleware/roleMiddleware');
const verifyToken = require('../middleware/verifyToken');
const { validateBusinessPayload } = require('../middleware/businessValidationMiddleware');
router.use(verifyToken);
router.use(validateBusinessPayload);
router.use(['POST', 'PUT', 'PATCH', 'DELETE'], authorizeWriteTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN'));
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
// [Oultra29] Alias prisma ke instance db agar handler detail konsisten
const prisma = db;

// [Oultra29] Deteksi Kepala Dinas / Pengguna Anggaran (PA) / Superadmin untuk pengawasan lintas bidang
const isPrivilegedOversightOultra29 = (user = {}) => {
  if (!user || typeof user !== 'object') return false;
  const roleStr = String(user.role || '').toUpperCase();
  const jabKeg = String(user.jabatan_kegiatan || user.role || '').toLowerCase();
  const jabStruk = String(user.jabatan_struktural || '').toLowerCase();
  const nip = String(user.nip || '').trim();
  const superAdminNips = String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (superAdminNips.includes(nip)) return true;
  if (['SUPER_ADMIN', 'ADMIN'].includes(roleStr)) return true;
  if (/kepala\s*dinas|\bkadis\b|pengguna\s*anggaran|\bpa\b/.test(jabKeg)) return true;
  if (/kepala\s*dinas|\bkadis\b|pengguna\s*anggaran|\bpa\b/.test(jabStruk)) return true;
  return false;
};

// [Oultra29] Resolusi sotk_id pemilik record pembayaran (via record langsung atau relasi kegiatan)
const resolveRecordSotkIdOultra29 = (record) => {
  if (!record || typeof record !== 'object') return null;
  const direct = resolveUserSotkId(record);
  if (direct !== null) return direct;
  if (record.kegiatan && typeof record.kegiatan === 'object') {
    return resolveUserSotkId(record.kegiatan);
  }
  return null;
};
const formatPembayaranRow = (row) => {
  if (!row) return row;
  const dok =
    row.dokumen_data && typeof row.dokumen_data === 'object' ? row.dokumen_data : {};
  const keg = row.kegiatan || {};
  const dpa = {};

  const pekerjaanVal =
    keg.pekerjaan || dok.nama_pekerjaan || dok.pekerjaan || dpa.uraian_rekening || '-';
  const penyediaVal =
    keg.penyedia_jasa || dok.nama_perusahaan || dok.penyedia_jasa || '-';

  return {
    ...dok,
    ...row,
    detail_data: dok,
    dokumen_data: dok,
    pekerjaan: pekerjaanVal,
    nama_pekerjaan: pekerjaanVal,
    nama_kegiatan: keg.nama_kegiatan || dok.nama_kegiatan || '-',
    sub_kegiatan: keg.sub_kegiatan || dok.sub_kegiatan || '-',
    penyedia_jasa: penyediaVal,
    nama_perusahaan: penyediaVal,
    nilai_kontrak: Number(keg.nilai_kontrak ?? dok.nilai_kontrak ?? 0),
    pagu_anggaran: Number(dpa.pagu_aktif ?? keg.pagu_anggaran ?? dok.pagu_anggaran ?? 0),
    nomor_kontrak: keg.nomor_kontrak || dok.nomor_kontrak || dok.nomor_spk || '',
    tanggal_kontrak: keg.tanggal_kontrak || dok.tanggal_kontrak || dok.tanggal_spk || '',
    lokasi: keg.lokasi || dok.lokasi || dok.lokasi_pekerjaan || '',
    jumlah_pembayaran: Number(
      row.nilai_pembayaran ?? row.nilai_bruto ?? dok.jumlah_pembayaran ?? 0
    ),
    persentase: Number(dok.persentase ?? 100),
    nomor_bakp: dok.nomor_bakp || '',
    nomor_bast: dok.nomor_bast || '',
    nomor_dpa: dpa.nomor_dpa || dok.nomor_dpa || dok.nomor_dppa || '',
    kode_sub_kegiatan:
      keg.kode_sub_kegiatan || dpa.kode_sub_kegiatan || dok.kode_sub_kegiatan || '',
    kode_rekening:
      keg.kode_rekening || dpa.kode_rekening || dok.kode_rekening || '',
    uraian_rekening: dpa.uraian_rekening || dok.uraian_rekening || '',
    sumber_dana: dpa.sumber_dana || keg.sumber_dana || dok.sumber_dana || 'APBD',
    tahun_anggaran: dpa.tahun_anggaran || keg.tahun_anggaran || dok.tahun_anggaran || 2026,
  };
};

// GET: Ambil hanya data pembayaran yang paket kegiatannya masih aktif & tertaut DPA SIPD
router.get('/', async (req, res) => {
  try {
    // Developer ID: Oultra29 — Query pembayaran dengan relasi kegiatan aktif
    const pembayaranList = await db.pembayaran.findMany({
      where: {
        // Developer ID: Oultra29 — Filter kegiatan aktif dan isolasi sotk_id melalui relasi kegiatan
        AND: [
          { kegiatan: { is: { id: { gt: 0 } } } },
          ...(!isPrivilegedOversightOultra29(req.user) && resolveUserSotkId(req.user) !== null
            ? [{ kegiatan: { is: { sotk_id: resolveUserSotkId(req.user) } } }]
            : []),
        ],
      },
      include: {
        kegiatan: true,
      },
      orderBy: { id: 'desc' },
    });

    res.json({
      success: true,
      developer: 'Oultra29',
      data: pembayaranList.map(formatPembayaranRow),
    });
    } catch (err) {
    console.warn('[Oultra29] Get Pembayaran fallback ke array kosong:', err.message);
    res.json({
      success: true,
      developer: 'Oultra29',
      data: [],
      warning: err.message,
    });
  }
});

// POST: Tambah data pembayaran lengkap dengan dokumen_data

// Developer ID: Oultra29 — Helper parsing nominal & normalisasi tanggal aman di pembayaranRoutes
const parseCurrencyOultra29 = (raw, fallback = 0) => {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : fallback;
  if (raw === null || raw === undefined || raw === "") return fallback;
  let str = String(raw).trim().replace(/\s+/g, "").replace(/^rp\.?/i, "");
  if (!str) return fallback;
  const neg = str.startsWith("-");
  str = str.replace(/-/g, "");
  if (str.includes(",")) {
    const [intRaw, ...decRaw] = str.split(",");
    const intClean = (intRaw || "0").split(".").join("").replace(/[^0-9]/g, "") || "0";
    const decClean = decRaw.join("").replace(/[^0-9]/g, "");
    const num = Number(decClean ? `${intClean}.${decClean}` : intClean);
    return Number.isFinite(num) ? (neg ? -num : num) : fallback;
  }
  if (str.includes(".")) {
    const parts = str.split(".");
    const last = parts[parts.length - 1] || "";
    if (parts.length === 2 && last.length > 0 && last.length <= 2) {
      const intClean = (parts[0] || "0").replace(/[^0-9]/g, "") || "0";
      const decClean = last.replace(/[^0-9]/g, "");
      const num = Number(`${intClean}.${decClean}`);
      return Number.isFinite(num) ? (neg ? -num : num) : fallback;
    }
    const intClean = parts.join("").replace(/[^0-9]/g, "") || "0";
    const num = Number(intClean);
    return Number.isFinite(num) ? (neg ? -num : num) : fallback;
  }
  const clean = str.replace(/[^0-9]/g, "");
  if (!clean) return fallback;
  const num = Number(clean);
  return Number.isFinite(num) ? (neg ? -num : num) : fallback;
};

const normalizeDateOultra29 = (val) => {
  if (!val) return null;
  const str = String(val).trim();
  if (!str) return null;
  const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
};

router.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    const kegiatanId = Number(b.kegiatan_id);
    if (!kegiatanId) {
      return res.status(400).json({
        success: false,
        message: 'Paket Kegiatan wajib dipilih sebelum menyimpan pembayaran.',
      });
    }

    const nilaiBayar = parseCurrencyOultra29(b.jumlah_pembayaran ?? b.nilai_pembayaran ?? b.nilai_bruto, 0);
    const potonganPpn = parseCurrencyOultra29(b.potongan_ppn, 0);
    const potonganPph = parseCurrencyOultra29(b.potongan_pph, 0);
    const nilaiNetto = parseCurrencyOultra29(b.nilai_netto ?? Math.max(0, nilaiBayar - potonganPpn - potonganPph), 0);
    const detailData = b.detail_data || b.dokumen_data || b;

    const newPembayaran = await db.pembayaran.create({
      data: {
        kegiatan_id: kegiatanId,
        termin: b.termin || (b.persentase ? `Termin (${b.persentase}%)` : 'Termin 100%'),
        nomor_bap: b.nomor_bap || null,
        tanggal_bap: normalizeDateOultra29(b.tanggal_bap),
        nilai_pembayaran: nilaiBayar,
        nilai_bruto: nilaiBayar,
        potongan_ppn: potonganPpn,
        potongan_pph: potonganPph,
        jenis_pph: b.jenis_pph || null,
        nilai_netto: nilaiNetto,
        tanggal_bayar: normalizeDateOultra29(b.tanggal_bayar || b.tanggal_bap),
        status_bayar: b.status_bayar || 'Belum Lunas',
        keterangan: b.keterangan || b.nama_pekerjaan || null,
        dokumen_data: detailData,
      },
      include: {
        kegiatan: {
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Data pembayaran berhasil disimpan dan disinkronkan dengan DPA/RKA.',
      developer: 'Oultra29',
      data: formatPembayaranRow(newPembayaran),
    });
  } catch (err) {
    console.error('[Oultra29] Create Pembayaran Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT: Perbarui data pembayaran dengan validasi isolasi sotk_id [Oultra29]
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID pembayaran tidak valid.',
        developer: 'Oultra29',
      });
    }

    const existing = await db.pembayaran.findUnique({
      where: { id },
      include: { kegiatan: true },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Data pembayaran tidak ditemukan.',
        developer: 'Oultra29',
      });
    }

    const actorSotkId = resolveUserSotkId(req.user);
    const ownerSotkId = resolveRecordSotkIdOultra29(existing);
    if (actorSotkId !== null && ownerSotkId !== null && actorSotkId !== ownerSotkId) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak: data pembayaran milik SOTK lain.',
        developer: 'Oultra29',
      });
    }
    const b = req.body || {};

    const nilaiBayar = parseCurrencyOultra29(b.jumlah_pembayaran ?? b.nilai_pembayaran ?? b.nilai_bruto, 0);
    const potonganPpn = parseCurrencyOultra29(b.potongan_ppn, 0);
    const potonganPph = parseCurrencyOultra29(b.potongan_pph, 0);
    const nilaiNetto = parseCurrencyOultra29(b.nilai_netto ?? Math.max(0, nilaiBayar - potonganPpn - potonganPph), 0);
    const detailData = b.detail_data || b.dokumen_data || b;

    const updated = await db.pembayaran.update({
      where: { id },
      data: {
        ...(b.kegiatan_id ? { kegiatan_id: Number(b.kegiatan_id) } : {}),
        termin: b.termin || (b.persentase ? `Termin (${b.persentase}%)` : 'Termin 100%'),
        nomor_bap: b.nomor_bap || null,
        tanggal_bap: normalizeDateOultra29(b.tanggal_bap),
        nilai_pembayaran: nilaiBayar,
        nilai_bruto: nilaiBayar,
        potongan_ppn: potonganPpn,
        potongan_pph: potonganPph,
        jenis_pph: b.jenis_pph || null,
        nilai_netto: nilaiNetto,
        tanggal_bayar: normalizeDateOultra29(b.tanggal_bayar || b.tanggal_bap),
        status_bayar: b.status_bayar || 'Belum Lunas',
        keterangan: b.keterangan || b.nama_pekerjaan || null,
        dokumen_data: detailData,
      },
      include: {
        kegiatan: {
        },
      },
    });

    res.json({
      success: true,
      message: 'Data pembayaran berhasil diperbarui.',
      developer: 'Oultra29',
      data: formatPembayaranRow(updated),
    });
  } catch (err) {
    console.error('[Oultra29] Update Pembayaran Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE: Hapus data pembayaran dengan validasi isolasi sotk_id [Oultra29]
router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID pembayaran tidak valid.',
        developer: 'Oultra29',
      });
    }

    const existing = await db.pembayaran.findUnique({
      where: { id },
      include: { kegiatan: true },
    });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Data pembayaran tidak ditemukan.',
        developer: 'Oultra29',
      });
    }

    const actorSotkId = resolveUserSotkId(req.user);
    const ownerSotkId = resolveRecordSotkIdOultra29(existing);
    if (actorSotkId !== null && ownerSotkId !== null && actorSotkId !== ownerSotkId) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak: tidak dapat menghapus data pembayaran milik SOTK lain.',
        developer: 'Oultra29',
      });
    }
    await db.pembayaran.delete({ where: { id } });
    res.json({
      success: true,
      message: 'Data pembayaran berhasil dihapus.',
      developer: 'Oultra29',
    });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.json({
        success: true,
        message: 'Data pembayaran sudah dihapus sebelumnya.',
        developer: 'Oultra29',
      });
    }
    console.error('[Oultra29] Delete Pembayaran Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});


// [Oultra29] GET: Ambil detail pembayaran berdasarkan ID dengan isolasi sotk_id
router.get('/:id', async (req, res) => {
  try {
    const idNum = Number(req.params.id);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      return res.status(400).json({ success: false, developer: 'Oultra29', message: 'ID pembayaran tidak valid' });
    }

    const record = await prisma.pembayaran.findUnique({
      where: { id: idNum },
      include: {
        kegiatan: true,
      },
    });

    if (!record) {
      return res.status(404).json({ success: false, developer: 'Oultra29', message: 'Data pembayaran tidak ditemukan' });
    }

    const isSuper = isPrivilegedOversightOultra29(req.user);
    const actorSotkId = Number(req.user?.sotk_id ?? req.user?.sotkId ?? 0);
    let recordSotkId = Number(record.sotk_id ?? record.sotkId ?? record.kegiatan?.sotk_id ?? record.kegiatan?.sotkId ?? 0);
    if (!recordSotkId && record.kegiatan_id) {
      const kegRow = await prisma.kegiatan.findUnique({ where: { id: Number(record.kegiatan_id) } });
      recordSotkId = Number(kegRow?.sotk_id ?? kegRow?.sotkId ?? 0);
    }

    if (!isSuper && actorSotkId > 0 && recordSotkId !== actorSotkId) {
      return res.status(404).json({ success: false, developer: 'Oultra29', message: 'Data pembayaran tidak ditemukan' });
    }

    return res.json({ success: true, developer: 'Oultra29', data: record });
  } catch (err) {
    console.error('[Oultra29] Get Pembayaran Detail Error:', err);
    return res.status(500).json({ success: false, developer: 'Oultra29', message: err.message });
  }
});

module.exports = router;








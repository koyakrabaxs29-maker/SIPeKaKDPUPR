/**
 * Progres Realisasi Keuangan & Fisik Routes - SIPeKaK SDA DPUPR Karimun
 * Developer ID: Oultra29
 */
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { authorizeWriteTiers } = require('../middleware/roleMiddleware');
const { validateBusinessPayload } = require('../middleware/businessValidationMiddleware');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

router.use(verifyToken);
router.use(authorizeWriteTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN', 'PENGAWAS_STAF'));
router.use(validateBusinessPayload);

const resolveActorSotkId = async (req) => {
  const direct = Number(req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.user?.sotk?.id);
  if (Number.isInteger(direct) && direct > 0) return direct;

  const userId = Number(req?.user?.id);
  if (Number.isInteger(userId) && userId > 0) {
    const dbUser = await db.user.findUnique({
      where: { id: userId },
      select: { sotk_id: true },
    });
    const fromDb = Number(dbUser?.sotk_id);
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

const parseAngka = (val, fallback = 0) => {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  const cleaned = String(val).replace(/,/g, '.').replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const hitungPersenKeuangan = (anggaranTotal, anggaranTerserap) => {
  const pagu = Math.max(0, parseAngka(anggaranTotal, 0));
  const serapan = Math.max(0, parseAngka(anggaranTerserap, 0));
  if (pagu <= 0) return 0;
  return Number(Math.min((serapan / pagu) * 100, 100).toFixed(2));
};

const formatProgresData = (item) => {
  const mingguKe = parseInt(item.minggu_ke, 10) || 1;
  const anggaranTotal = Math.max(0, parseAngka(item.anggaran_total ?? item.pagu_anggaran, 0));
  const anggaranTerserap = Math.max(0, parseAngka(item.anggaran_terserap ?? item.realisasi_anggaran, 0));
  const persenKeuangan = hitungPersenKeuangan(anggaranTotal, anggaranTerserap);
  const realisasiFisik = parseAngka(item.realisasi_fisik ?? item.progres_fisik, 0);

  return {
    ...item,
    minggu_ke: mingguKe,
    termin: item.termin || `Minggu ${mingguKe}`,
    anggaran_total: anggaranTotal,
    anggaran_terserap: anggaranTerserap,
    persen_keuangan: persenKeuangan,
    realisasi_fisik: realisasiFisik,
    progres_fisik: parseAngka(item.progres_fisik ?? realisasiFisik, 0),
    periode_awal: item.periode_awal || item.tanggal_laporan || '',
    periode_akhir: item.periode_akhir || '',
    keterangan: item.keterangan || item.uraian_pekerjaan || '',
  };
};

// GET: Ambil data realisasi keuangan terisolasi per SOTK
router.get('/', async (req, res) => {
  try {
    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);

    if (!unrestricted && !actorSotkId) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak [Oultra29]: akun tidak memiliki SOTK aktif.',
      });
    }

    const whereClause = unrestricted
      ? undefined
      : { kegiatan: { is: { sotk_id: actorSotkId } } };

    const progresList = await db.progres.findMany({
      where: whereClause,
      include: { kegiatan: true },
      orderBy: [{ minggu_ke: 'asc' }, { id: 'desc' }],
    });

    return res.json({
      success: true,
      developer: 'Oultra29',
      data: progresList.map(formatProgresData),
    });
  } catch (err) {
    console.error('[Oultra29] Get Progres Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET: Ambil detail progres berdasarkan ID dengan validasi SOTK
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID progres tidak valid.' });
    }

    const progres = await db.progres.findUnique({
      where: { id },
      include: { kegiatan: true },
    });
    if (!progres) {
      return res.status(404).json({ success: false, message: 'Data progres tidak ditemukan.' });
    }

    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);
    const ownerSotkId = Number(progres.kegiatan?.sotk_id);

    if (!unrestricted && (!actorSotkId || (ownerSotkId > 0 && ownerSotkId !== actorSotkId))) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak [Oultra29]: data progres berada di luar SOTK Anda.',
      });
    }

    return res.json({
      success: true,
      developer: 'Oultra29',
      data: formatProgresData(progres),
    });
  } catch (err) {
    console.error('[Oultra29] Get Detail Progres Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST: Tambah laporan progres terisolasi per SOTK
router.post('/', async (req, res) => {
  try {
    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);
    if (!unrestricted && !actorSotkId) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak [Oultra29]: akun tidak memiliki SOTK aktif.',
      });
    }

    const body = req.body || {};
    const parsedKegiatanId = Number(body.kegiatan_id);
    const kegiatanId = Number.isInteger(parsedKegiatanId) && parsedKegiatanId > 0 ? parsedKegiatanId : null;

    if (!unrestricted && !kegiatanId) {
      return res.status(400).json({
        success: false,
        message: 'kegiatan_id wajib dipilih agar progres terikat pada SOTK yang valid.',
      });
    }

    let kegiatanRecord = null;
    if (kegiatanId) {
      kegiatanRecord = await db.kegiatan.findUnique({
        where: { id: kegiatanId },
        select: { id: true, sotk_id: true },
      });
      if (!kegiatanRecord) {
        return res.status(404).json({ success: false, message: 'Kegiatan rujukan tidak ditemukan.' });
      }
      if (!unrestricted && Number(kegiatanRecord.sotk_id) !== actorSotkId) {
        return res.status(403).json({
          success: false,
          message: 'Akses ditolak [Oultra29]: kegiatan berada di luar SOTK Anda.',
        });
      }
    }

    const mingguKe = parseInt(body.minggu_ke ?? body.minggu, 10) || 1;
    const anggaranTotal = Math.max(0, parseAngka(body.anggaran_total ?? body.pagu_anggaran, 0));
    const anggaranTerserap = Math.max(0, parseAngka(body.anggaran_terserap ?? body.realisasi_anggaran, 0));
    const realisasiFisik = Math.max(0, Math.min(100, parseAngka(body.realisasi_fisik ?? body.progres_fisik, 0)));
    const targetRencana = Math.max(0, Math.min(100, parseAngka(body.target_rencana, 0)));
    const deviasi = Number((realisasiFisik - targetRencana).toFixed(2));
    const periodeAwal = body.periode_awal || body.tanggal_laporan || new Date().toISOString().split('T')[0];
    const periodeAkhir = body.periode_akhir || '';
    const keterangan = body.keterangan || body.uraian_pekerjaan || '';
    const status = body.status || 'Dalam Proses';

    const newProgres = await db.progres.create({
      data: {
        kegiatan_id: kegiatanId,
        pekerjaan: body.pekerjaan || '',
        minggu_ke: mingguKe,
        termin: body.termin || `Minggu ${mingguKe}`,
        anggaran_total: anggaranTotal,
        anggaran_terserap: anggaranTerserap,
        realisasi_fisik: realisasiFisik,
        progres_fisik: realisasiFisik,
        target_rencana: targetRencana,
        deviasi,
        periode_awal: periodeAwal,
        periode_akhir: periodeAkhir,
        tanggal_laporan: periodeAwal,
        status,
        keterangan,
        uraian_pekerjaan: keterangan,
      },
    });

    if (kegiatanId) {
      await db.kegiatan.updateMany({
        where: unrestricted ? { id: kegiatanId } : { id: kegiatanId, sotk_id: actorSotkId },
        data: {
          persentase_fisik: realisasiFisik,
          status_kegiatan: status.includes('Selesai') ? 'Selesai' : 'Berjalan',
        },
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Laporan realisasi keuangan & fisik berhasil ditambahkan.',
      developer: 'Oultra29',
      data: formatProgresData(newProgres),
    });
  } catch (err) {
    console.error('[Oultra29] Create Progres Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT: Update laporan progres dengan validasi SOTK
router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID progres tidak valid.' });
    }

    const existing = await db.progres.findUnique({
      where: { id },
      include: { kegiatan: { select: { id: true, sotk_id: true } } },
    });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data progres tidak ditemukan.' });
    }

    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);
    const existingOwnerSotkId = Number(existing.kegiatan?.sotk_id);

    if (!unrestricted && (!actorSotkId || (existingOwnerSotkId > 0 && existingOwnerSotkId !== actorSotkId))) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak [Oultra29]: data progres berada di luar SOTK Anda.',
      });
    }

    const body = req.body || {};
    const parsedKegiatanId = Number(body.kegiatan_id ?? existing.kegiatan_id);
    const kegiatanId = Number.isInteger(parsedKegiatanId) && parsedKegiatanId > 0 ? parsedKegiatanId : null;

    if (kegiatanId && !unrestricted) {
      const targetKeg = await db.kegiatan.findUnique({
        where: { id: kegiatanId },
        select: { id: true, sotk_id: true },
      });
      if (!targetKeg || Number(targetKeg.sotk_id) !== actorSotkId) {
        return res.status(403).json({
          success: false,
          message: 'Akses ditolak [Oultra29]: kegiatan tujuan berada di luar SOTK Anda.',
        });
      }
    }

    const mingguKe = parseInt(body.minggu_ke ?? body.minggu ?? existing.minggu_ke, 10) || 1;
    const anggaranTotal = Math.max(0, parseAngka(body.anggaran_total ?? body.pagu_anggaran ?? existing.anggaran_total, 0));
    const anggaranTerserap = Math.max(0, parseAngka(body.anggaran_terserap ?? body.realisasi_anggaran ?? existing.anggaran_terserap, 0));
    const realisasiFisik = Math.max(
      0,
      Math.min(100, parseAngka(body.realisasi_fisik ?? body.progres_fisik ?? existing.realisasi_fisik, 0))
    );
    const targetRencana = Math.max(0, Math.min(100, parseAngka(body.target_rencana ?? existing.target_rencana, 0)));
    const deviasi = Number((realisasiFisik - targetRencana).toFixed(2));
    const periodeAwal = body.periode_awal ?? body.tanggal_laporan ?? existing.periode_awal ?? '';
    const periodeAkhir = body.periode_akhir ?? existing.periode_akhir ?? '';
    const keterangan = body.keterangan ?? body.uraian_pekerjaan ?? existing.keterangan ?? '';
    const status = body.status ?? existing.status ?? 'Dalam Proses';

    const updated = await db.progres.update({
      where: { id },
      data: {
        kegiatan_id: kegiatanId,
        pekerjaan: body.pekerjaan ?? existing.pekerjaan ?? '',
        minggu_ke: mingguKe,
        termin: body.termin || `Minggu ${mingguKe}`,
        anggaran_total: anggaranTotal,
        anggaran_terserap: anggaranTerserap,
        realisasi_fisik: realisasiFisik,
        progres_fisik: realisasiFisik,
        target_rencana: targetRencana,
        deviasi,
        periode_awal: periodeAwal,
        periode_akhir: periodeAkhir,
        tanggal_laporan: periodeAwal,
        status,
        keterangan,
        uraian_pekerjaan: keterangan,
      },
    });

    if (kegiatanId) {
      await db.kegiatan.updateMany({
        where: unrestricted ? { id: kegiatanId } : { id: kegiatanId, sotk_id: actorSotkId },
        data: {
          persentase_fisik: realisasiFisik,
          status_kegiatan: status.includes('Selesai') ? 'Selesai' : 'Berjalan',
        },
      });
    }

    return res.json({
      success: true,
      message: 'Laporan realisasi keuangan & fisik berhasil diperbarui.',
      developer: 'Oultra29',
      data: formatProgresData(updated),
    });
  } catch (err) {
    console.error('[Oultra29] Update Progres Error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE: Hapus laporan progres dengan validasi SOTK
router.delete('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'ID progres tidak valid.' });
    }

    const existing = await db.progres.findUnique({
      where: { id },
      include: { kegiatan: { select: { id: true, sotk_id: true } } },
    });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Data progres tidak ditemukan.' });
    }

    const actorSotkId = await resolveActorSotkId(req);
    const unrestricted = isSuperAdminWithoutSotk(req, actorSotkId);
    const ownerSotkId = Number(existing.kegiatan?.sotk_id);

    if (!unrestricted && (!actorSotkId || (ownerSotkId > 0 && ownerSotkId !== actorSotkId))) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak [Oultra29]: data progres berada di luar SOTK Anda.',
      });
    }

    await db.progres.delete({ where: { id } });

    return res.json({
      success: true,
      message: 'Data progres berhasil dihapus.',
      developer: 'Oultra29',
    });
  } catch (err) {
    console.error('[Oultra29] Delete Progres Error:', err);
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Data progres sudah tidak ditemukan.' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
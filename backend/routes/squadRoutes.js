/**
- SDA Squad Routes - SIPeKaK SDA DPUPR Karimun
- Pengurutan Otomatis:
- 1. Kepala Bidang (No. 1)
- 2. Maksimal 3 Orang Pejabat Fungsional (No. 2 - 4)
- 3. Personil Lainnya Tersusun Berdasarkan Abjad Nama Lengkap (No. 5 dst.)
- Developer ID: Oultra29
 */
const express = require('express');
const router = express.Router();
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch {
  bcrypt = require('bcryptjs');
}
const { PrismaClient } = require('@prisma/client');
const verifyToken = require('../middleware/verifyToken');
const { authorizeWriteTiers, authorizeTiers } = require('../middleware/roleMiddleware');
router.use(verifyToken, authorizeTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN')); // Oultra29

const db = new PrismaClient();

const publicUserSelect = {
  id: true,
  nip: true,
  nama_lengkap: true,
  jabatan_struktural: true,
  jabatan_kegiatan: true,
  no_handphone: true,
  photo: true,
};

const isKepalaBidang = (jabatan = '') =>
  /kepala\s*bidang|\bkabid\b/i.test(String(jabatan || '').trim());

const isPejabatFungsional = (jabatan = '') => {
  const text = String(jabatan || '').trim();
  if (!text || isKepalaBidang(text)) return false;
  return /pejabat\s*fungsional|\bfungsional\b|ahli\s*(utama|madya|muda|pertama)/i.test(text);
};

const compareNamaAbjad = (a, b) =>
  String(a?.nama_lengkap || '')
    .trim()
    .localeCompare(String(b?.nama_lengkap || '').trim(), 'id', {
      sensitivity: 'base',
    });

const sortSdaSquad = (list = []) => {
  const kabid = [];
  const fungsional = [];
  const lainnya = [];

  for (const person of list) {
    const jab = person?.jabatan_struktural || '';
    if (isKepalaBidang(jab)) {
      kabid.push(person);
    } else if (isPejabatFungsional(jab)) {
      fungsional.push(person);
    } else {
      lainnya.push(person);
    }
  }

  kabid.sort(compareNamaAbjad);
  fungsional.sort(compareNamaAbjad);

  const top3Fungsional = fungsional.slice(0, 3);
  const sisaFungsional = fungsional.slice(3);
  const kelompokAbjad = [...lainnya, ...sisaFungsional].sort(compareNamaAbjad);

  return [...kabid, ...top3Fungsional, ...kelompokAbjad];
};

// GET: Ambil semua data personil SDA Squad (tanpa field password)
router.get('/', verifyToken, async (req, res) => {
  try {
    const rawList = await db.user.findMany({
      orderBy: { id: 'asc' },
      select: publicUserSelect,
    });
    const squadList = sortSdaSquad(rawList);
    res.json({ success: true, developer: 'Oultra29', data: squadList });
  } catch (err) {
    console.error('[Oultra29] Get Squad Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET: Ambil detail personil berdasarkan ID (tanpa field password)
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const user = await db.user.findUnique({
      where: { id: Number(id) },
      select: publicUserSelect,
    });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'Personil tidak ditemukan.' });
    }
    res.json({ success: true, developer: 'Oultra29', data: user });
  } catch (err) {
    console.error('[Oultra29] Get Squad Detail Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST: Tambah personil baru
router.post('/', verifyToken, async (req, res) => {
  try {
    const {
      nip,
      nama_lengkap,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      password,
    } = req.body;

    if (!nip || !nama_lengkap || !password) {
      return res.status(400).json({
        success: false,
        message: 'NIP, Nama Lengkap, dan Password wajib diisi.',
      });
    }

    const cleanNip = String(nip).trim();
    const existing = await db.user.findUnique({
      where: { nip: cleanNip },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'NIP sudah terdaftar dalam sistem.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.user.create({
      data: {
        nip: cleanNip,
        nama_lengkap: String(nama_lengkap).trim(),
        jabatan_struktural: jabatan_struktural || '',
        jabatan_kegiatan: jabatan_kegiatan || '',
        no_handphone: no_handphone || '',
        password: hashedPassword,
      },
      select: publicUserSelect,
    });

    res.status(201).json({
      success: true,
      message: 'Personil berhasil disimpan.',
      developer: 'Oultra29',
      data: newUser,
    });
  } catch (err) {
    console.error('[Oultra29] Create Squad Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT: Update personil berdasarkan ID
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nip,
      nama_lengkap,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      password,
    } = req.body;

    const updateData = {
      nip: nip ? String(nip).trim() : undefined,
      nama_lengkap: nama_lengkap ? String(nama_lengkap).trim() : undefined,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
    };

    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await db.user.update({
      where: { id: Number(id) },
      data: updateData,
      select: publicUserSelect,
    });

    res.json({
      success: true,
      message: 'Personil berhasil diperbarui.',
      developer: 'Oultra29',
      data: updated,
    });
  } catch (err) {
    console.error('[Oultra29] Update Squad Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE: Hapus personil berdasarkan ID
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.user.delete({
      where: { id: Number(id) },
    });
    res.json({
      success: true,
      message: 'Personil berhasil dihapus.',
      developer: 'Oultra29',
    });
  } catch (err) {
    console.error('[Oultra29] Delete Squad Error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;




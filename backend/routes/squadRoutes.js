
// [Oultra29] enforceSquadSotkIsolation: paksa sotk_id sesuai aktor bila bukan SUPER_ADMIN / PA
function applySotkScope(req, targetFilter = {}) {
  const actor = req.user || {};
  const roleUpper = String(actor.role || actor.role_key || "").trim().toUpperCase();
  const isPrivileged = roleUpper === "SUPER_ADMIN" || roleUpper === "PA";
  if (!isPrivileged) {
    const actorSotkId = actor.sotk_id ?? actor.sotkId ?? null;
    targetFilter.sotk_id = actorSotkId;
    if (req.query) req.query.sotk_id = actorSotkId != null ? String(actorSotkId) : "";
  }
  return targetFilter;
}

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
router.use(verifyToken, (req, res, next) => {
  if (isSuperAdminActor(req)) return next();
  return authorizeTiers('ADMIN_KPA', 'PEJABAT_TEKNIS_KEUANGAN')(req, res, next);
}); // Oultra29

const db = new PrismaClient();

// Oultra29_SOTK_ISOLATION
const resolveActorSotkId = (req) => {
  const raw = req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.sotk_id ?? null;
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const isSuperAdminActor = (req) => {
  const role = String(
    req?.user?.role || req?.user?.role_key || req?.user?.tier || req?.user?.level || ""
  ).toUpperCase();
  // [Oultra29] SUPER_ADMIN dan PA dapat mengakses lintas SOTK
  return role === "SUPER_ADMIN" || role === "PA" || role === "ADMIN_PUSAT" || role === "ADMIN_DPUPR";
};

const publicUserSelect = {
  sotk_id: true,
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
    const actorSotkId = resolveActorSotkId(req);
    const whereClause = !isSuperAdminActor(req) && actorSotkId ? { sotk_id: actorSotkId } : undefined;
    const rawList = await db.user.findMany({
      where: whereClause,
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
    const actorSotkId = resolveActorSotkId(req);
    const user = await db.user.findUnique({
      where: { id: Number(id) },
      select: publicUserSelect,
    });
    if (user && !isSuperAdminActor(req) && actorSotkId && Number(user.sotk_id) !== actorSotkId) {
      return res.status(404).json({ success: false, message: 'Personil tidak ditemukan.' });
    }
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

    const actorSotkId = resolveActorSotkId(req);
    const requestedSotkId = Number(req.body?.sotk_id);
    const assignedSotkId = !isSuperAdminActor(req)
      ? actorSotkId
      : (Number.isInteger(requestedSotkId) && requestedSotkId > 0 ? requestedSotkId : null);

    const newUser = await db.user.create({
      data: {
        nip: cleanNip,
        nama_lengkap: String(nama_lengkap).trim(),
        jabatan_struktural: jabatan_struktural || '',
        jabatan_kegiatan: jabatan_kegiatan || '',
        no_handphone: no_handphone || '',
        sotk_id: assignedSotkId,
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
    const actorSotkId = resolveActorSotkId(req);
    const existingTarget = await db.user.findUnique({
      where: { id: Number(id) },
      select: { id: true, sotk_id: true },
    });
    if (!existingTarget) {
      return res.status(404).json({ success: false, message: 'Personil tidak ditemukan.' });
    }
    if (!isSuperAdminActor(req) && actorSotkId && Number(existingTarget.sotk_id) !== actorSotkId) {
      return res.status(404).json({ success: false, message: 'Personil tidak ditemukan.' });
    }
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
    const actorSotkId = resolveActorSotkId(req);
    const existingTarget = await db.user.findUnique({
      where: { id: Number(id) },
      select: { id: true, sotk_id: true },
    });
    if (!existingTarget) {
      return res.status(404).json({ success: false, message: 'Personil tidak ditemukan.' });
    }
    if (!isSuperAdminActor(req) && actorSotkId && Number(existingTarget.sotk_id) !== actorSotkId) {
      return res.status(404).json({ success: false, message: 'Personil tidak ditemukan.' });
    }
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




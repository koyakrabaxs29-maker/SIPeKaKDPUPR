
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
 * SIPeKaK Bidang SDA - User & SDA Squad Controller
 * Developer ID: Oultra29
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { normalizeRoleKey } = require('../middleware/roleMiddleware');

const db = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

// [Oultra29] Normalisasi sotk_id menjadi integer positif atau null
const normalizeSotkIdOultra29 = (val) => {
  if (val === null || val === undefined || val === '') return null;
  const parsed = Number(val);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

// Minimisasi data sensitif sesuai UU PDP Pasal 35 & 36 (kecualikan hash password)
const sanitizeUserRecord = (record) => {
  if (!record || typeof record !== 'object') return record;
  const { password, ...safeFields } = record;
  return safeFields;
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

// [Oultra29] Helper isolasi akses per peran & SOTK
const getActorScopeOultra29 = (user = {}) => {
  const roleKey = normalizeRoleKey(user);
  const sotkId = normalizeSotkIdOultra29(user.sotk_id ?? user.sotkId);
  return {
    roleKey,
    sotkId,
    isCrossBidang: roleKey === 'SUPER_ADMIN' || roleKey === 'PA',
    canManageAccounts: roleKey === 'SUPER_ADMIN' || roleKey === 'ADMIN_BIDANG',
  };
};

// 1. Mendapatkan daftar akun/personil sesuai cakupan peran & SOTK [Oultra29]
exports.getAllSquad = async (req, res) => {
  try {
    const { search, sotk_id, sotkId } = req.query;
  applySotkScope(req, req.query);
    const scope = getActorScopeOultra29(req.user || {});
    const requestedSotkId = normalizeSotkIdOultra29(sotk_id ?? sotkId);
    const conditions = [];

    if (!scope.isCrossBidang) {
      if (!scope.sotkId) {
        return res.status(403).json({
          status: 'fail',
          message: 'Akun belum terikat pada bidang (SOTK)',
        });
      }
      conditions.push({ sotk_id: scope.sotkId });
    } else if (requestedSotkId !== null) {
      conditions.push({ sotk_id: requestedSotkId });
    }

    if (search) {
      conditions.push({
        OR: [
          { nama_lengkap: { contains: search, mode: 'insensitive' } },
          { nip: { contains: search, mode: 'insensitive' } },
          { jabatan_struktural: { contains: search, mode: 'insensitive' } },
          { jabatan_kegiatan: { contains: search, mode: 'insensitive' } },
        ],
      });
    }

    const queryOptions = { orderBy: { id: 'asc' } };
    if (conditions.length === 1) queryOptions.where = conditions[0];
    else if (conditions.length > 1) queryOptions.where = { AND: conditions };

    const rawList = await db.user.findMany(queryOptions);
    const squadList = sortSdaSquad(rawList).map(sanitizeUserRecord);

    res.json({
      status: 'success',
      developer: 'Oultra29',
      count: squadList.length,
      data: squadList,
    });
  } catch (err) {
    console.error('[Oultra29] Get All Squad Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data akun/personil',
    });
  }
};

// 2. Detail akun/personil berdasarkan ID (cek batas SOTK) [Oultra29]
exports.getSquadById = async (req, res) => {
  try {
    const personil = await db.user.findUnique({
      where: { id: parseInt(req.params.id, 10) },
    });
    if (!personil) {
      return res.status(404).json({ status: 'fail', message: 'Data akun tidak ditemukan' });
    }

    const scope = getActorScopeOultra29(req.user || {});
    if (!scope.isCrossBidang && personil.sotk_id !== scope.sotkId) {
      return res.status(403).json({ status: 'fail', message: 'Akses ditolak: data di luar bidang Anda' });
    }

    res.json({
      status: 'success',
      developer: 'Oultra29',
      data: sanitizeUserRecord(personil),
    });
  } catch (err) {
    console.error('[Oultra29] Get Squad By ID Error:', err.message);
    res.status(500).json({ status: 'error', message: 'Gagal mengambil detail akun' });
  }
};

// 3. Membuat akun/personil baru (SuperAdmin -> PA/Admin Bidang; Admin Bidang -> KPA/PPK/PPTK/Staf Keuangan) [Oultra29]
exports.createSquad = async (req, res) => {
  try {
    const scope = getActorScopeOultra29(req.user || {});
    if (!scope.canManageAccounts) {
      return res.status(403).json({
        status: 'fail',
        message: 'Hanya SuperAdmin atau Admin Bidang yang berwenang membuat akun',
      });
    }

    const {
      nama_lengkap,
      nip,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      no_hp,
      password,
      sotk_id,
      sotkId,
      role,
    } = req.body;

    if (!nama_lengkap || !nip || !jabatan_struktural) {
      return res.status(400).json({
        status: 'fail',
        message: 'Nama lengkap, NIP, dan jabatan struktural wajib diisi',
      });
    }

    const requestedSotkId = normalizeSotkIdOultra29(sotk_id ?? sotkId);
    let resolvedSotkId = null;

    if (scope.roleKey === 'ADMIN_BIDANG') {
      if (!scope.sotkId) {
        return res.status(403).json({ status: 'fail', message: 'Admin Bidang belum memiliki bidang (SOTK)' });
      }
      if (requestedSotkId && requestedSotkId !== scope.sotkId) {
        return res.status(403).json({ status: 'fail', message: 'Admin Bidang hanya dapat membuat akun di bidangnya sendiri' });
      }
      const reqRole = String(role || jabatan_kegiatan || '').toUpperCase();
      if (!/\bkpa\b|\bppk\b|\bpptk\b|keuangan|bendahara|staf/.test(reqRole)) {
        return res.status(403).json({
          status: 'fail',
          message: 'Admin Bidang hanya dapat membuat akun KPA, PPK, PPTK, atau Staf Keuangan Bidang',
        });
      }
      resolvedSotkId = scope.sotkId;
    } else {
      resolvedSotkId = requestedSotkId;
      if (!resolvedSotkId && String(role || '').toUpperCase() !== 'PA') {
        return res.status(400).json({ status: 'fail', message: 'Bidang (sotk_id) wajib dipilih' });
      }
    }

    if (resolvedSotkId) {
      const sotkExists = await db.sotk.findUnique({ where: { id: resolvedSotkId } });
      if (!sotkExists) {
        return res.status(404).json({ status: 'fail', message: 'Bidang (SOTK) tidak ditemukan' });
      }
    }

    const rawPassword =
      typeof password === 'string' && password.trim().length >= 8
        ? password.trim()
        : crypto.randomBytes(12).toString('base64url');
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const newPersonil = await db.user.create({
      data: {
        nama_lengkap: String(nama_lengkap).trim(),
        nip: String(nip).trim(),
        jabatan_struktural: String(jabatan_struktural).trim(),
        jabatan_kegiatan: jabatan_kegiatan || role || 'Staf Keuangan Bidang',
        no_handphone: no_handphone || no_hp || '-',
        password: hashedPassword,
        ...(resolvedSotkId ? { sotk_id: resolvedSotkId } : {}),
      },
    });

    res.status(201).json({
      status: 'success',
      message: 'Akun berhasil ditambahkan',
      developer: 'Oultra29',
      data: sanitizeUserRecord(newPersonil),
    });
  } catch (err) {
    console.error('[Oultra29] Create Squad Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan akun baru (kemungkinan NIP sudah terdaftar)',
    });
  }
};

// 4. Memperbarui data akun/personil (cek batas SOTK) [Oultra29]
exports.updateSquad = async (req, res) => {
  try {
    const numericId = parseInt(req.params.id, 10);
    const existing = await db.user.findUnique({ where: { id: numericId } });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Data akun tidak ditemukan' });
    }

    const scope = getActorScopeOultra29(req.user || {});
    if (!scope.canManageAccounts) {
      return res.status(403).json({ status: 'fail', message: 'Tidak memiliki izin mengubah akun' });
    }
    if (scope.roleKey === 'ADMIN_BIDANG' && existing.sotk_id !== scope.sotkId) {
      return res.status(403).json({ status: 'fail', message: 'Akses ditolak: akun berada di luar bidang Anda' });
    }

    const {
      nama_lengkap,
      nip,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      no_hp,
      sotk_id,
      sotkId,
    } = req.body;

    const requestedSotkId = normalizeSotkIdOultra29(sotk_id ?? sotkId);
    if (scope.roleKey === 'ADMIN_BIDANG' && requestedSotkId && requestedSotkId !== scope.sotkId) {
      return res.status(403).json({ status: 'fail', message: 'Admin Bidang tidak dapat memindahkan akun ke bidang lain' });
    }

    const finalSotkId = scope.roleKey === 'SUPER_ADMIN' ? (requestedSotkId ?? existing.sotk_id) : existing.sotk_id;

    const updatedPersonil = await db.user.update({
      where: { id: numericId },
      data: {
        nama_lengkap,
        nip,
        jabatan_struktural,
        jabatan_kegiatan,
        no_handphone: no_handphone || no_hp,
        ...(finalSotkId ? { sotk_id: finalSotkId } : {}),
      },
    });

    res.json({
      status: 'success',
      message: 'Data akun berhasil diperbarui',
      developer: 'Oultra29',
      data: sanitizeUserRecord(updatedPersonil),
    });
  } catch (err) {
    console.error('[Oultra29] Update Squad Error:', err.message);
    res.status(500).json({ status: 'error', message: 'Gagal memperbarui data akun' });
  }
};

// 5. Menghapus akun/personil (cek batas SOTK) [Oultra29]
exports.deleteSquad = async (req, res) => {
  try {
    const numericId = parseInt(req.params.id, 10);
    const existing = await db.user.findUnique({ where: { id: numericId } });
    if (!existing) {
      return res.status(404).json({ status: 'fail', message: 'Data akun tidak ditemukan' });
    }

    const scope = getActorScopeOultra29(req.user || {});
    if (!scope.canManageAccounts) {
      return res.status(403).json({ status: 'fail', message: 'Tidak memiliki izin menghapus akun' });
    }
    if (scope.roleKey === 'ADMIN_BIDANG' && existing.sotk_id !== scope.sotkId) {
      return res.status(403).json({ status: 'fail', message: 'Akses ditolak: akun berada di luar bidang Anda' });
    }

    await db.user.delete({ where: { id: numericId } });
    res.json({
      status: 'success',
      message: 'Akun berhasil dihapus',
      developer: 'Oultra29',
    });
  } catch (err) {
    console.error('[Oultra29] Delete Squad Error:', err.message);
    res.status(500).json({ status: 'error', message: 'Gagal menghapus akun' });
  }
};

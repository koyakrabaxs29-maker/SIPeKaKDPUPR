/**
 * SIPeKaK Bidang SDA - User & SDA Squad Controller
 * Developer ID: Oultra29
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const db = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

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

// 1. Mendapatkan semua personil SDA Squad (dengan fitur pencarian instan)
exports.getAllSquad = async (req, res) => {
  try {
    const { search } = req.query;
    const queryOptions = {
      orderBy: { id: 'asc' },
    };

    if (search) {
      queryOptions.where = {
        OR: [
          { nama_lengkap: { contains: search, mode: 'insensitive' } },
          { nip: { contains: search, mode: 'insensitive' } },
          { jabatan_struktural: { contains: search, mode: 'insensitive' } },
          { jabatan_kegiatan: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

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
      message: 'Gagal mengambil data SDA Squad',
    });
  }
};

// 2. Mendapatkan detail personil berdasarkan ID
exports.getSquadById = async (req, res) => {
  try {
    const { id } = req.params;
    const personil = await db.user.findUnique({
      where: { id: parseInt(id, 10) },
    });

    if (!personil) {
      return res.status(404).json({
        status: 'fail',
        message: 'Personil SDA Squad tidak ditemukan',
      });
    }

    res.json({
      status: 'success',
      developer: 'Oultra29',
      data: sanitizeUserRecord(personil),
    });
  } catch (err) {
    console.error('[Oultra29] Get Squad By ID Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil detail personil',
    });
  }
};

// 3. Menambah personil baru SDA Squad (dengan hashing bcrypt & sandi acak jika kosong)
exports.createSquad = async (req, res) => {
  try {
    const {
      nama_lengkap,
      nip,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      no_hp,
      password,
    } = req.body;

    if (!nama_lengkap || !nip || !jabatan_struktural) {
      return res.status(400).json({
        status: 'fail',
        message: 'Nama lengkap, NIP, dan jabatan struktural wajib diisi',
      });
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
        jabatan_kegiatan: jabatan_kegiatan || '-',
        no_handphone: no_handphone || no_hp || '-',
        password: hashedPassword,
      },
    });

    res.status(201).json({
      status: 'success',
      message: 'Personil SDA Squad berhasil ditambahkan',
      developer: 'Oultra29',
      data: sanitizeUserRecord(newPersonil),
    });
  } catch (err) {
    console.error('[Oultra29] Create Squad Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan personil baru (kemungkinan NIP sudah terdaftar)',
    });
  }
};

// 4. Memperbarui data personil
exports.updateSquad = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nama_lengkap,
      nip,
      jabatan_struktural,
      jabatan_kegiatan,
      no_handphone,
      no_hp,
    } = req.body;

    const updatedPersonil = await db.user.update({
      where: { id: parseInt(id, 10) },
      data: {
        nama_lengkap,
        nip,
        jabatan_struktural,
        jabatan_kegiatan,
        no_handphone: no_handphone || no_hp,
      },
    });

    res.json({
      status: 'success',
      message: 'Data personil SDA Squad berhasil diperbarui',
      developer: 'Oultra29',
      data: sanitizeUserRecord(updatedPersonil),
    });
  } catch (err) {
    console.error('[Oultra29] Update Squad Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui data personil',
    });
  }
};

// 5. Menghapus personil SDA Squad
exports.deleteSquad = async (req, res) => {
  try {
    const { id } = req.params;
    await db.user.delete({
      where: { id: parseInt(id, 10) },
    });

    res.json({
      status: 'success',
      message: 'Personil SDA Squad berhasil dihapus',
      developer: 'Oultra29',
    });
  } catch (err) {
    console.error('[Oultra29] Delete Squad Error:', err.message);
    res.status(500).json({
      status: 'error',
      message: 'Gagal menghapus personil SDA Squad',
    });
  }
};

/**
 * Controller Kegiatan (Terintegrasi Penuh Master DPA/RKA SIPD RI) - SIPeKaK SDA DPUPR Karimun
 * Mendukung Resolusi Judul Paket [ - ] & Pagu Per-Paket dari DPA/RKA SIPD
 * Backend Port: 5001 | Database: PostgreSQL
 * Developer ID / Signature: Oultra29
 */
const { pool } = require('../config/db');

const parseNominal = (val) => {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;

  const cleaned = String(val)
    .replace(/Rp\.?/gi, '')
    .replace(/\s+/g, '')
    .replace(/\.(?=\d{3}(?:\D|$))/g, '')
    .replace(',', '.');

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

const pickFirst = (...candidates) => {
  for (const val of candidates) {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return null;
};

const cleanJudulPaket = (raw) => {
  return String(raw || '')
    .replace(/^\[\s*-\s*\]\s*[-–]?\s*/, '')
    .replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, '')
    .replace(
      /\s+REHABILITASI\s+SEAWAL\s+DAN\s+BANGUNAN\s+PENGAMAN\s+PANTAI\s+LAINNYA.*$/i,
      ''
    )
    .replace(/\s+Spesifikasi\s*[:\-]?.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const parseJsonSafe = (val) => {
  if (!val) return {};
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return {};
  }
};

const normalizeDate = (val) => {
  if (!val) return null;
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }

  const str = String(val).trim();
  if (!str || str === '-' || str.toLowerCase() === 'invalid date') return null;

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const idMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (idMatch) {
    return `${idMatch[3]}-${idMatch[2].padStart(2, '0')}-${idMatch[1].padStart(2, '0')}`;
  }

  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return null;
};

// Developer ID: Oultra29 - Resolver aman untuk record DPA/SIPD
const resolveDpaRecord = async (sipdDpaId) => {
  const cleanId = String(sipdDpaId ?? "").trim();
  if (!cleanId) return null;
  try {
    const isNum = /^\d+$/.test(cleanId);
    const sql = isNum
      ? "SELECT * FROM sipd_dpa WHERE id = $1 LIMIT 1"
      : "SELECT * FROM sipd_dpa WHERE kode_sub_kegiatan = $1 OR CAST(id AS TEXT) = $1 LIMIT 1";
    const param = isNum ? Number(cleanId) : cleanId;
    const res = await pool.query(sql, [param]);
    return res?.rows?.[0] || null;
  } catch {
    return null;
  }
};

// Penurunan otomatis hierarki kode Bidang, Program, dan Kegiatan dari kode Sub Kegiatan SIPD
const parseHierarkiSipd = (kodeSub = '', dpa = {}) => {
  const parts = String(kodeSub || '').split('.').filter(Boolean);
  const kodeBidang =
    dpa?.kode_bidang || (parts.length >= 2 ? parts.slice(0, 2).join('.') : '1.03');
  const namaBidang =
    dpa?.nama_bidang || 'Bidang Sumber Daya Air - Dinas PUPR';
  const kodeProgram =
    dpa?.kode_program || (parts.length >= 3 ? parts.slice(0, 3).join('.') : '');
  const kodeKegiatan =
    dpa?.kode_kegiatan || (parts.length >= 5 ? parts.slice(0, 5).join('.') : '');

  return {
    kode_bidang: kodeBidang,
    nama_bidang: namaBidang,
    kode_program: kodeProgram,
    nama_program: dpa?.nama_program || '',
    kode_kegiatan: kodeKegiatan,
    nama_kegiatan_dpa: dpa?.nama_kegiatan || ''
  };
};

// Cocokkan judul & pagu paket [ - ] dari raw_sipd_data->paket_list
const resolvePaketFromDpaRaw = (dpaRaw, candidateTitle = '', candidateCategory = '') => {
  const raw = parseJsonSafe(dpaRaw);
  const paketList = Array.isArray(raw.paket_list) ? raw.paket_list : [];
  if (paketList.length === 0) return null;

  const cleanedTarget = cleanJudulPaket(candidateTitle).toLowerCase();
  if (cleanedTarget) {
    const exactMatch = paketList.find(
      (p) =>
        cleanJudulPaket(p.judul_pekerjaan || p.pekerjaan || '').toLowerCase() ===
        cleanedTarget
    );
    if (exactMatch) {
      return {
        judul: cleanJudulPaket(exactMatch.judul_pekerjaan || exactMatch.pekerjaan),
        pagu: parseNominal(exactMatch.pagu_sesudah ?? exactMatch.pagu_anggaran ?? 0),
        kategori: exactMatch.kategori || ''
      };
    }
  }

  // Jika hanya terdapat 1 paket [ - ] pada rekening tersebut, gunakan paket tunggal tersebut
  if (paketList.length === 1) {
    const single = paketList[0];
    return {
      judul: cleanJudulPaket(single.judul_pekerjaan || single.pekerjaan),
      pagu: parseNominal(single.pagu_sesudah ?? single.pagu_anggaran ?? 0),
      kategori: single.kategori || ''
    };
  }

  // Jika ada filter kategori dan hanya ada 1 paket pada kategori tersebut
  if (candidateCategory) {
    const byCat = paketList.filter(
      (p) =>
        String(p.kategori || '').trim().toLowerCase() ===
        String(candidateCategory).trim().toLowerCase()
    );
    if (byCat.length === 1) {
      return {
        judul: cleanJudulPaket(byCat[0].judul_pekerjaan || byCat[0].pekerjaan),
        pagu: parseNominal(byCat[0].pagu_sesudah ?? byCat[0].pagu_anggaran ?? 0),
        kategori: byCat[0].kategori || ''
      };
    }
  }

  return null;
};

const extractKegiatanPayload = async (rawBody = {}) => {
  const b = {
    ...(rawBody.data && typeof rawBody.data === 'object' ? rawBody.data : {}),
    ...(rawBody.form && typeof rawBody.form === 'object' ? rawBody.form : {}),
    ...rawBody
  };

  // Developer ID: Oultra29 - Ambil sipdDpaId dari payload secara aman
  const sipdDpaId = pickFirst(
    b.sipd_dpa_id,
    b.sipdDpaId,
    b.dpa_id,
    b.dpaId
  ) || null;
  const dpa = (typeof sipdDpaId !== 'undefined' ? await resolveDpaRecord(sipdDpaId) : null);

  const kodeSubKegiatan = dpa
    ? dpa.kode_sub_kegiatan
    : pickFirst(b.kode_sub_kegiatan, b.kodeSubKegiatan) || '';

  const namaSubKegiatan = dpa
    ? dpa.nama_sub_kegiatan
    : pickFirst(b.nama_sub_kegiatan, b.nama_kegiatan, b.namaKegiatan, b.kegiatan, b.sub_kegiatan) ||
      'Kegiatan SDA Karimun';

  const kodeRekening = dpa
    ? dpa.kode_rekening
    : pickFirst(b.kode_rekening, b.kodeRekening) || '';

  const uraianRekening = dpa
    ? dpa.uraian_rekening
    : pickFirst(b.uraian_rekening, b.uraianRekening) || '';

  const hierarki = parseHierarkiSipd(kodeSubKegiatan, dpa || b);

  const sumberDana = dpa?.sumber_dana
    ? dpa.sumber_dana
    : pickFirst(b.sumber_dana, b.sumberDana, b.dana) || 'APBD';

  const tahunAnggaran = dpa?.tahun_anggaran
    ? Number(dpa.tahun_anggaran)
    : Number(b.tahun_anggaran ?? b.tahunAnggaran) || new Date().getFullYear();

  const rawInputPekerjaan =
    pickFirst(
      b.nama_pekerjaan,
      b.pekerjaan,
      b.judul_pekerjaan,
      b.namaPekerjaan,
      b.judulPekerjaan
    ) || '';

  const matchedPaket = dpa
    ? resolvePaketFromDpaRaw(dpa.raw_sipd_data, rawInputPekerjaan, b.kategori)
    : null;

  const finalPekerjaan = cleanJudulPaket(
    rawInputPekerjaan &&
      rawInputPekerjaan.toLowerCase() !== String(uraianRekening || '').trim().toLowerCase()
      ? rawInputPekerjaan
      : matchedPaket?.judul || rawInputPekerjaan || uraianRekening || ''
  );

  // Prioritaskan pagu spesifik per-paket [ - ], fallback ke pagu_aktif rekening DPA
  const explicitPagu = parseNominal(b.pagu_anggaran ?? b.paguAnggaran ?? b.pagu_sesudah);
  const paguAnggaran =
    explicitPagu > 0
      ? explicitPagu
      : matchedPaket?.pagu > 0
        ? matchedPaket.pagu
        : dpa
          ? Number(dpa.pagu_aktif || 0)
          : 0;

  const nomorDpa = dpa?.nomor_dpa || pickFirst(b.nomor_dpa, b.nomor_dppa) || '';

  const mergedExtra = {
    ...b,
    nomor_dpa: nomorDpa,
    jenis_dokumen: dpa?.jenis_dokumen || b.jenis_dokumen || '',
    ...hierarki,
    kode_sub_kegiatan: kodeSubKegiatan,
    nama_sub_kegiatan: namaSubKegiatan,
    kode_rekening: kodeRekening,
    uraian_rekening: uraianRekening,
    judul_pekerjaan: finalPekerjaan,
    nama_pekerjaan: finalPekerjaan,
    pekerjaan: finalPekerjaan,
    sumber_dana: sumberDana,
    tahun_anggaran: tahunAnggaran,
    pagu_anggaran: paguAnggaran
  };

  return {
    raw: mergedExtra,
    kode_sub_kegiatan: kodeSubKegiatan || null,
    kode_rekening: kodeRekening || null,
    pagu_anggaran: paguAnggaran,
    nama_kegiatan: hierarki.nama_kegiatan_dpa || namaSubKegiatan,
    pekerjaan: finalPekerjaan,
    penyedia_jasa:
      pickFirst(b.penyedia_jasa, b.penyediaJasa, b.nama_perusahaan, b.pelaksana) || '-',
    nilai_kontrak: parseNominal(b.nilai_kontrak ?? b.nilaiKontrak ?? b.kontrak ?? 0), // Developer ID: Oultra29
    tahun_anggaran: tahunAnggaran,
    tanggal_kontrak: normalizeDate(
      pickFirst(b.tanggal_spk, b.tanggal_kontrak, b.tgl_kontrak, b.tgl_spk)
    ),
    tanggal_selesai_kontrak: normalizeDate(
      pickFirst(
        b.tanggal_selesai,
        b.tanggal_selesai_kontrak,
        b.tgl_selesai_kontrak,
        b.tgl_selesai
      )
    ),
    kategori: String(pickFirst(b.kategori, matchedPaket?.kategori, b.jenis_kegiatan) || 'konstruksi').toLowerCase(), // Developer ID: Oultra29
    keterangan: pickFirst(b.keterangan, b.catatan) || '',
    sumber_dana: sumberDana,
    sub_kegiatan: kodeSubKegiatan
      ? `${kodeSubKegiatan} - ${namaSubKegiatan}`
      : namaSubKegiatan,
    lokasi: pickFirst(b.lokasi, b.lokasi_pekerjaan),
    nomor_kontrak: pickFirst(b.nomor_kontrak, b.nomor_spk),
    waktu_pelaksanaan: pickFirst(
      b.waktu_pelaksanaan,
      b.jangka_waktu ? `${b.jangka_waktu} Hari Kalender` : null
    ),
    ppk_nama: pickFirst(b.nama_ppk, b.ppk_nama),
    ppk_nip: pickFirst(b.ppk_nip, b.nip_ppk),
    pptk_nama: pickFirst(b.pptk, b.pptk_nama, b.nama_pptk),
    pptk_nip: pickFirst(b.pptk_nip, b.nip_pptk)
  };
};

const initKegiatanSchema = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS kegiatan (
        id SERIAL PRIMARY KEY,
        nama_kegiatan TEXT NOT NULL,
        pekerjaan TEXT,
        penyedia_jasa VARCHAR(255),
        nilai_kontrak NUMERIC(15, 2) DEFAULT 0,
        tahun_anggaran INT DEFAULT 2026,
        tanggal_kontrak VARCHAR(50),
        tanggal_selesai_kontrak VARCHAR(50),
        kategori VARCHAR(50) DEFAULT 'Perencanaan',
        keterangan TEXT,
        created_by VARCHAR(100) DEFAULT 'Oultra29',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    const alterQueries = [
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS kode_sub_kegiatan VARCHAR(100)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS kode_rekening VARCHAR(100)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS pagu_anggaran NUMERIC(15, 2) DEFAULT 0`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS sumber_dana VARCHAR(100)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS sub_kegiatan TEXT`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS lokasi TEXT`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS nomor_kontrak VARCHAR(150)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS waktu_pelaksanaan VARCHAR(100)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS ppk_nama VARCHAR(150)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS ppk_nip VARCHAR(50)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS pptk_nama VARCHAR(150)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS pptk_nip VARCHAR(50)`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS extra_data JSONB DEFAULT '{}'::jsonb`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()`,
      `ALTER TABLE kegiatan ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()`
    ];

    for (const sql of alterQueries) {
      await pool.query(sql);
    }

    await pool.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'kegiatan' AND column_name = 'updatedAt'
        ) THEN
          EXECUTE 'ALTER TABLE kegiatan ALTER COLUMN "updatedAt" SET DEFAULT NOW()';
        END IF;
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'kegiatan' AND column_name = 'createdAt'
        ) THEN
          EXECUTE 'ALTER TABLE kegiatan ALTER COLUMN "createdAt" SET DEFAULT NOW()';
        END IF;

        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'pembayaran') THEN
          DELETE FROM pembayaran WHERE kegiatan_id IS NULL OR kegiatan_id NOT IN (SELECT id FROM kegiatan);
          ALTER TABLE pembayaran DROP CONSTRAINT IF EXISTS pembayaran_kegiatan_id_fkey;
          ALTER TABLE pembayaran
            ADD CONSTRAINT pembayaran_kegiatan_id_fkey
            FOREIGN KEY (kegiatan_id) REFERENCES kegiatan(id) ON DELETE CASCADE;
        END IF;

        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'progres') THEN
          DELETE FROM progres WHERE kegiatan_id IS NOT NULL AND kegiatan_id NOT IN (SELECT id FROM kegiatan);
          ALTER TABLE progres DROP CONSTRAINT IF EXISTS progres_kegiatan_id_fkey;
          ALTER TABLE progres
            ADD CONSTRAINT progres_kegiatan_id_fkey
            FOREIGN KEY (kegiatan_id) REFERENCES kegiatan(id) ON DELETE CASCADE;
        END IF;
      END $$;
    `);
  } catch (err) {
    console.error('[Oultra29] Init DB Table "kegiatan" Error:', err.message);
  }
};

const schemaReady = initKegiatanSchema();

const formatRowOutput = (row) => {
  if (!row) return row;
  const extra = parseJsonSafe(row.extra_data);
  const dpaRaw = parseJsonSafe(row.dpa_raw_sipd_data);
  const kodeSub = row.dpa_kode_sub_kegiatan || row.kode_sub_kegiatan || extra.kode_sub_kegiatan || '';

  const rawNamaSub =
    row.dpa_nama_sub_kegiatan ||
    extra.nama_sub_kegiatan ||
    (row.sub_kegiatan
      ? String(row.sub_kegiatan)
          .replace(new RegExp(`^${kodeSub.replace(/\./g, '\\.')}\\s*-\\s*`), '')
          .trim()
      : '') ||
    row.nama_kegiatan ||
    '';

  const hierarki = parseHierarkiSipd(kodeSub, {
    kode_bidang: extra.kode_bidang,
    nama_bidang: extra.nama_bidang,
    kode_program: row.dpa_kode_program || extra.kode_program,
    nama_program: row.dpa_nama_program || extra.nama_program,
    kode_kegiatan: row.dpa_kode_kegiatan || extra.kode_kegiatan,
    nama_kegiatan: row.dpa_nama_kegiatan || extra.nama_kegiatan_dpa || dpaRaw.nama_kegiatan
  });

  const judulKegiatanDpa =
    row.dpa_nama_kegiatan ||
    dpaRaw.nama_kegiatan ||
    extra.nama_kegiatan_dpa ||
    extra.judul_kegiatan ||
    row.nama_kegiatan ||
    '';

  const subKegiatanFormatted =
    kodeSub && rawNamaSub && !String(rawNamaSub).startsWith(kodeSub)
      ? `${kodeSub} - ${rawNamaSub}`
      : rawNamaSub || kodeSub || '';

  const uraianRek = row.dpa_uraian_rekening || extra.uraian_rekening || '';
  const storedPekerjaan = cleanJudulPaket(
    row.pekerjaan || extra.judul_pekerjaan || extra.nama_pekerjaan || extra.pekerjaan || ''
  );

  // Pertahankan judul paket spesifik bila sudah memuat konteks paket/lokasi/jenis pekerjaan
  const hasSpecificPaketTitle =
    /\b(pengawasan|supervisi|pengawas|perencanaan|perencana|pembangunan|rehabilitasi|normalisasi|perkuatan tebing|seawall|bronjong|irigasi|wilayah|kecamatan|kelurahan|desa|rt\b|rw\b|tunda bayar)\b/i.test(
      storedPekerjaan
    ) &&
    storedPekerjaan.toLowerCase() !== String(uraianRek).trim().toLowerCase();

  const isGenericUraian =
    !storedPekerjaan ||
    (!hasSpecificPaketTitle &&
      (storedPekerjaan.toLowerCase() === String(uraianRek).trim().toLowerCase() ||
        /^belanja\s+(modal|jasa|barang|pegawai)\b/i.test(storedPekerjaan)));

  const resolvedPaket = resolvePaketFromDpaRaw(
    dpaRaw,
    isGenericUraian ? '' : storedPekerjaan,
    row.kategori
  );

  const pekerjaanVal =
    (!isGenericUraian ? storedPekerjaan : resolvedPaket?.judul || storedPekerjaan) ||
    uraianRek ||
    '';

  // Prioritaskan pagu spesifik per-paket [ - ] sebelum pagu_aktif rekening induk
  const rowPagu = parseNominal(row.pagu_anggaran);
  const extraPagu = parseNominal(extra.pagu_anggaran);
  const dpaPagu = parseNominal(row.dpa_pagu_aktif);

  let paguPaketFinal = 0;
  if (resolvedPaket?.pagu > 0) {
    paguPaketFinal = resolvedPaket.pagu;
  } else if (rowPagu > 0) {
    paguPaketFinal = rowPagu;
  } else if (extraPagu > 0) {
    paguPaketFinal = extraPagu;
  } else {
    paguPaketFinal = dpaPagu;
  }

  const lokasiVal =
    row.lokasi ||
    extra.lokasi_pekerjaan ||
    extra.lokasi ||
    'Kabupaten Karimun';

  const nomorKontrakVal = row.nomor_kontrak || extra.nomor_spk || extra.nomor_kontrak || '';
  const tglKontrakVal = normalizeDate(
    row.tanggal_kontrak || extra.tanggal_spk || extra.tanggal_kontrak
  );
  const tglSelesaiVal = normalizeDate(
    row.tanggal_selesai_kontrak || extra.tanggal_selesai || extra.tanggal_selesai_kontrak
  );
  const nomorDpaVal = row.dpa_nomor_dpa || extra.nomor_dpa || extra.nomor_dppa || '';
  const penyediaVal = row.penyedia_jasa || extra.nama_perusahaan || extra.penyedia_jasa || '';
  const ppkVal = row.ppk_nama || extra.nama_ppk || extra.ppk_nama || '';
  const pptkVal = row.pptk_nama || extra.pptk || extra.pptk_nama || '';

  return {
    ...extra,
    ...row,
    ...hierarki,
    nomor_dpa: nomorDpaVal,
    nomor_dppa: nomorDpaVal,
    jenis_dokumen: row.dpa_jenis_dokumen || extra.jenis_dokumen || '',
    judul_kegiatan: judulKegiatanDpa,
    nama_kegiatan_dpa: judulKegiatanDpa,
    kode_sub_kegiatan: kodeSub,
    nama_sub_kegiatan: rawNamaSub,
    sub_kegiatan: subKegiatanFormatted,
    kode_rekening: row.dpa_kode_rekening || row.kode_rekening || extra.kode_rekening || '',
    uraian_rekening: uraianRek,
    sumber_dana: row.dpa_sumber_dana || row.sumber_dana || extra.sumber_dana || 'APBD',
    pagu_anggaran: paguPaketFinal,
    pagu_dpa: paguPaketFinal,
    pekerjaan: pekerjaanVal,
    nama_pekerjaan: pekerjaanVal,
    judul_pekerjaan: pekerjaanVal,
    lokasi: lokasiVal,
    lokasi_pekerjaan: lokasiVal,
    nomor_kontrak: nomorKontrakVal,
    nomor_spk: nomorKontrakVal,
    nilai_kontrak: Number(row.nilai_kontrak) || 0,
    tanggal_kontrak: tglKontrakVal,
    tanggal_spk: tglKontrakVal,
    tanggal_selesai_kontrak: tglSelesaiVal,
    tanggal_selesai: tglSelesaiVal,
    penyedia_jasa: penyediaVal,
    nama_perusahaan: penyediaVal,
    nama_ppk: ppkVal,
    ppk_nama: ppkVal,
    pptk: pptkVal,
    pptk_nama: pptkVal,
    // Developer ID: Oultra29 — Snapshot data mandiri tanpa ketergantungan endpoint SIPD
    dpa_snapshot: nomorDpaVal
      ? {
          nomor_dpa: nomorDpaVal,
          jenis_dokumen: row.dpa_jenis_dokumen || '',
          kode_program: hierarki.kode_program,
          nama_program: hierarki.nama_program,
          kode_kegiatan: hierarki.kode_kegiatan,
          nama_kegiatan: judulKegiatanDpa,
          kode_sub_kegiatan: kodeSub,
          nama_sub_kegiatan: rawNamaSub,
          kode_rekening: row.dpa_kode_rekening || row.kode_rekening || '',
          uraian_rekening: uraianRek,
          sumber_dana: row.dpa_sumber_dana || 'APBD',
          pagu_aktif: dpaPagu,
          raw_sipd_data: dpaRaw
        }
      : null
  };
};

// Developer ID: Oultra29 — Query mandiri tanpa ketergantungan tabel/alias SIPD/DPA
const BASE_SELECT_QUERY = `
  SELECT
    k.*,
    COALESCE(k.extra_data->>'nomor_dpa', '') AS dpa_nomor_dpa,
    COALESCE(k.extra_data->>'jenis_dokumen', '') AS dpa_jenis_dokumen,
    COALESCE(k.extra_data->>'kode_program', '') AS dpa_kode_program,
    COALESCE(k.extra_data->>'nama_program', '') AS dpa_nama_program,
    COALESCE(k.extra_data->>'kode_kegiatan', '') AS dpa_kode_kegiatan,
    k.nama_kegiatan AS dpa_nama_kegiatan,
    k.kode_sub_kegiatan AS dpa_kode_sub_kegiatan,
    k.sub_kegiatan AS dpa_nama_sub_kegiatan,
    k.kode_rekening AS dpa_kode_rekening,
    '' AS dpa_uraian_rekening,
    k.sumber_dana AS dpa_sumber_dana,
    COALESCE(k.pagu_anggaran, 0) AS dpa_pagu_aktif,
    COALESCE(k.extra_data->'raw_sipd_data', 'null'::jsonb) AS dpa_raw_sipd_data
  FROM kegiatan k
`;


// Helper Developer ID: Oultra29 - Deteksi akses oversight lintas bidang
const isPrivilegedOversightUser = (req) => {
  if (req?.isPrivilegedOversight === true) return true;
  const user = req?.user || {};
  const nip = String(user.nip || '').trim();
  const superNips = String(process.env.SUPERADMIN_NIPS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const combined = [user.role, user.jabatan_kegiatan, user.jabatan_struktural]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  return (
    superNips.includes(nip) ||
    /SUPER_ADMIN|SUPERADMIN|ADMIN_PUSAT|ADMIN_DPUPR|KEPALA_DINAS|KEPALA DINAS|\bKADIS\b|PENGGUNA ANGGARAN|\bPA\b/.test(combined)
  );
};

// Helper Developer ID: Oultra29 - Resolusi sotk_id bidang pengguna aktif secara aman (tanpa fallback acak lintas bidang)
const resolveUserSotkId = async (req) => {
  const tokenSotk = Number(req?.user?.sotk_id ?? req?.user?.sotkId ?? req?.user?.sotk?.id);
  if (Number.isInteger(tokenSotk) && tokenSotk > 0) {
    return tokenSotk;
  }

  const userId = Number(req?.user?.id);
  const nip = String(req?.user?.nip || "").trim();

  try {
    if (Number.isInteger(userId) && userId > 0) {
      const byId = await pool.query('SELECT sotk_id FROM "user" WHERE id = $1 LIMIT 1', [userId]);
      const dbSotk = Number(byId.rows?.[0]?.sotk_id);
      if (Number.isInteger(dbSotk) && dbSotk > 0) return dbSotk;
    }
    if (nip) {
      const byNip = await pool.query('SELECT sotk_id FROM "user" WHERE nip = $1 LIMIT 1', [nip]);
      const dbSotk = Number(byNip.rows?.[0]?.sotk_id);
      if (Number.isInteger(dbSotk) && dbSotk > 0) return dbSotk;
    }
    return null;
  } catch (err) {
    console.warn("[Oultra29] Gagal resolusi sotk_id pengguna:", err.message);
    return null;
  }
};

const createKegiatan = async (req, res) => {
  try {
    await schemaReady;
    // Developer ID: Oultra29 - Penyimpanan kegiatan baru terisolasi per sotk_id
    const p = await extractKegiatanPayload(req.body);
    const userSotkId = await resolveUserSotkId(req);

    if (userSotkId === null || userSotkId === undefined) {
      return res.status(403).json({
        success: false,
        message: 'SOTK pengguna tidak terdeteksi. Akses pembuatan kegiatan ditolak.'
      });
    }

    const createdBy =
      req.user?.nip ||
      req.user?.nama_lengkap ||
      p.pptk_nip ||
      'Oultra29';

    const values = [
      p.sipd_dpa_id ?? null,
      p.kategori ?? null,
      p.kode_sub_kegiatan ?? '',
      p.kode_rekening ?? '',
      p.nama_kegiatan || p.nama_sub_kegiatan || 'Kegiatan DPUPR Karimun',
      p.sub_kegiatan ?? p.nama_sub_kegiatan ?? null,
      p.pekerjaan ?? null,
      p.penyedia_jasa ?? null,
      p.pagu_anggaran ?? 0,
      p.nilai_kontrak ?? 0,
      p.nilai_addendum ?? 0,
      p.tahun_anggaran ?? new Date().getFullYear(),
      p.sumber_dana ?? 'APBD',
      p.lokasi ?? null,
      p.nomor_kontrak ?? null,
      p.waktu_pelaksanaan ?? null,
      p.tanggal_kontrak ?? null,
      p.tanggal_selesai_kontrak ?? null,
      p.ppk_nama ?? null,
      p.ppk_nip ?? null,
      p.pptk_nama ?? null,
      p.pptk_nip ?? null,
      p.keterangan ?? null,
      p.status_kegiatan ?? 'draft',
      p.persentase_fisik ?? 0,
      JSON.stringify(p.raw ?? {}),
      createdBy,
      Number(userSotkId)
    ];

    const insertQuery = `
      INSERT INTO kegiatan (
        sipd_dpa_id,
        kategori,
        kode_sub_kegiatan,
        kode_rekening,
        nama_kegiatan,
        sub_kegiatan,
        pekerjaan,
        penyedia_jasa,
        pagu_anggaran,
        nilai_kontrak,
        nilai_addendum,
        tahun_anggaran,
        sumber_dana,
        lokasi,
        nomor_kontrak,
        waktu_pelaksanaan,
        tanggal_kontrak,
        tanggal_selesai_kontrak,
        ppk_nama,
        ppk_nip,
        pptk_nama,
        pptk_nip,
        keterangan,
        status_kegiatan,
        persentase_fisik,
        extra_data,
        created_by,
        sotk_id,
        created_at,
        updated_at,
        "createdAt",
        "updatedAt"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26::jsonb, $27, $28,
        NOW(), NOW(), NOW(), NOW()
      )
      RETURNING id;
    `;

    const inserted = await pool.query(insertQuery, values);
    const newId = inserted.rows[0]?.id;

    const fullRes = await pool.query(`${BASE_SELECT_QUERY} WHERE k.id = $1`, [newId]);
    const formatted = typeof formatRowOutput === 'function' ? formatRowOutput(fullRes.rows[0]) : fullRes.rows[0];

    return res.status(201).json({
      success: true,
      message: 'Data kegiatan berhasil ditambahkan!',
      id: newId,
      data: formatted
    });
  } catch (err) {
    console.error('[Oultra29] ERROR SQL INSERT KEGIATAN:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan data kegiatan: ' + err.message
    });
  }
};

// Hapus satuan + sinkron hapus data terkait di tabel pembayaran & progres
const deleteKegiatan = async (req, res) => {
  const client = await pool.connect();
  try {
    await schemaReady;
    const kegiatanId = Number(req.params.id);
    const userSotkId = await resolveUserSotkId(req);

    const ownedRes = await client.query(
      'SELECT id FROM kegiatan WHERE id = $1 AND sotk_id = $2 LIMIT 1',
      [kegiatanId, userSotkId]
    );
    if (ownedRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data kegiatan tidak ditemukan atau bukan milik bidang Anda.'
      });
    }

    await client.query('BEGIN');
    await client.query('DELETE FROM pembayaran WHERE kegiatan_id = $1', [kegiatanId]);
    await client.query('DELETE FROM progres WHERE kegiatan_id = $1', [kegiatanId]);
    await client.query('DELETE FROM kegiatan WHERE id = $1 AND sotk_id = $2', [kegiatanId, userSotkId]);
    await client.query('COMMIT');

    return res.status(200).json({
      success: true,
      message: 'Kegiatan beserta data progres dan pembayaran terkait berhasil dihapus.'
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[Oultra29] ERROR DELETE KEGIATAN:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

// Hapus massal + sinkron hapus data terkait di tabel pembayaran & progres
const bulkDeleteKegiatan = async (req, res) => {
  const client = await pool.connect();
  try {
    await schemaReady;
    const rawIds = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const ids = rawIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);

    if (ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Pilih minimal satu daftar kegiatan yang akan dihapus.'
      });
    }

    const userSotkId = await resolveUserSotkId(req);
    const ownedRowsRes = await client.query(
      'SELECT id FROM kegiatan WHERE id = ANY($1::int[]) AND sotk_id = $2',
      [ids, userSotkId]
    );
    const allowedIds = ownedRowsRes.rows.map((r) => Number(r.id));

    await client.query('BEGIN');
    if (allowedIds.length > 0) {
      await client.query('DELETE FROM pembayaran WHERE kegiatan_id = ANY($1::int[])', [allowedIds]);
      await client.query('DELETE FROM progres WHERE kegiatan_id = ANY($1::int[])', [allowedIds]);
    }
    const deleted = await client.query(
      'DELETE FROM kegiatan WHERE id = ANY($1::int[]) AND sotk_id = $2 RETURNING id',
      [allowedIds, userSotkId]
    );
    await client.query('COMMIT');

    return res.status(200).json({
      success: true,
      message: `${deleted.rowCount} paket kegiatan beserta data terkait berhasil dihapus.`,
      deletedCount: deleted.rowCount
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[Oultra29] ERROR BULK DELETE KEGIATAN:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus kegiatan terpilih: ' + err.message
    });
  } finally {
    client.release();
  }
};


// Developer ID: Oultra29 - Handler daftar kegiatan terisolasi per sotk_id
const getKegiatan = async (req, res) => {
  try {
    if (typeof schemaReady !== 'undefined') {
      await schemaReady;
    }

    const privileged = isPrivilegedOversightUser(req);
    const userSotkId = await resolveUserSotkId(req);

    if (!privileged && !userSotkId) {
      return res.status(403).json({
        success: false,
        message: 'SOTK pengguna tidak terdeteksi. Akses daftar kegiatan ditolak.'
      });
    }

    const conditions = [];
    const params = [];

    if (!privileged && userSotkId) {
      params.push(Number(userSotkId));
      conditions.push(`k.sotk_id = $${params.length}::integer`);
    }

    if (req.query?.kategori && String(req.query.kategori).trim() !== '') {
      params.push(String(req.query.kategori).trim().toLowerCase());
      conditions.push(`LOWER(COALESCE(k.kategori, '')) = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `
      ${BASE_SELECT_QUERY}
      LEFT JOIN sotk s ON s.id = k.sotk_id
      ${whereClause}
      ORDER BY k.id DESC
    `;

    const result = await pool.query(sql, params);
    const formattedRows = result.rows.map((r) => ({
      ...(typeof formatRowOutput === 'function' ? formatRowOutput(r) : r),
      sotk_kode: r.sotk_kode ?? null,
      sotk_nama: r.sotk_nama ?? null,
    }));

    return res.status(200).json({
      success: true,
      data: formattedRows,
      kegiatan: formattedRows,
      total: formattedRows.length
    });
  } catch (err) {
    console.error('[Oultra29] ERROR GET KEGIATAN:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat data kegiatan: ' + err.message
    });
  }
};

// Developer ID: Oultra29 - Handler detail kegiatan tunggal terisolasi per sotk_id
const getKegiatanById = async (req, res) => {
  try {
    const id = Number(req.params?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID kegiatan tidak valid.'
      });
    }

    const resolvedByIdSotk = typeof resolveUserSotkId === 'function' ? await resolveUserSotkId(req) : null;
    const userSotkId = resolvedByIdSotk ?? req.user?.sotk_id ?? req.user?.sotkId ?? null;
    const params = [id];
    let sotkFilterSql = '';

    if (userSotkId !== null && userSotkId !== undefined && String(userSotkId).trim() !== '') {
      const parsedSotkId = Number(userSotkId);
      params.push(Number.isFinite(parsedSotkId) ? parsedSotkId : userSotkId);
      sotkFilterSql = ` AND k.sotk_id = $${params.length}`;
    }

    const sql = `
      SELECT
        k.*,
        s.kode AS sotk_kode,
        s.nama AS sotk_nama
      FROM kegiatan k
      LEFT JOIN sotk s ON s.id = k.sotk_id
      WHERE k.id = $1${sotkFilterSql}
      LIMIT 1
    `;

    const result = await pool.query(sql, params);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data kegiatan tidak ditemukan atau berada di luar SOTK aktif.'
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
      kegiatan: result.rows[0]
    });
  } catch (err) {
    console.error('[Oultra29] ERROR GET KEGIATAN BY ID:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat detail kegiatan: ' + err.message
    });
  }
};


// Developer ID: Oultra29 - Handler updateKegiatan terisolasi per sotk_id
const updateKegiatan = async (req, res) => {
  try {
    if (typeof schemaReady !== 'undefined') {
      await schemaReady;
    }

    const id = Number(req.params?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID kegiatan tidak valid.'
      });
    }

    const userSotkId =
      typeof resolveUserSotkId === 'function'
        ? await resolveUserSotkId(req)
        : (req.user?.sotk_id ?? req.user?.sotkId ?? null);

    const body = {
      ...(req.body?.data && typeof req.body.data === 'object' ? req.body.data : {}),
      ...(req.body || {})
    };

    const floatFields = new Set([
      'nilai_kontrak',
      'pagu_anggaran',
      'nilai_addendum',
      'persentase_fisik'
    ]);

    const intFields = new Set([
      'tahun_anggaran'
    ]);

    const fieldCastMap = {
      nilai_kontrak: '::double precision',
      pagu_anggaran: '::double precision',
      nilai_addendum: '::double precision',
      persentase_fisik: '::double precision',
      tahun_anggaran: '::integer'
    };

    const allowedFields = [
      'nama_kegiatan',
      'pekerjaan',
      'penyedia_jasa',
      'nilai_kontrak',
      'pagu_anggaran',
      'nilai_addendum',
      'tahun_anggaran',
      'kategori',
      'keterangan',
      'sumber_dana',
      'sub_kegiatan',
      'kode_sub_kegiatan',
      'kode_rekening',
      'lokasi',
      'nomor_kontrak',
      'waktu_pelaksanaan',
      'tanggal_kontrak',
      'tanggal_selesai_kontrak',
      'ppk_nama',
      'ppk_nip',
      'pptk_nama',
      'pptk_nip',
      'status_kegiatan',
      'persentase_fisik'
    ];

    const setClauses = [];
    const params = [];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
        let val = body[field];

        if (floatFields.has(field) || intFields.has(field)) {
          if (val === '' || val === null) {
            val = null;
          } else {
            const numVal = Number(String(val).replace(/,/g, ''));
            if (!Number.isFinite(numVal)) {
              return res.status(400).json({
                success: false,
                message: `Nilai field ${field} tidak valid.`
              });
            }
            val = intFields.has(field) ? Math.trunc(numVal) : numVal;
          }
        } else if (typeof val === 'string' && val.trim() === '') {
          val = field === 'tanggal_kontrak' || field === 'tanggal_selesai_kontrak' ? null : '';
        } else if (val !== null && typeof val !== 'string') {
          val = String(val);
        }

        params.push(val);
        const pgCast = fieldCastMap[field] || '::text';
        setClauses.push(`${field} = $${params.length}${pgCast}`);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data perubahan yang dikirim untuk diperbarui.'
      });
    }

    setClauses.push('updated_at = NOW()', '"updatedAt" = NOW()');

    params.push(id);
    const idParamIdx = params.length;

    const privileged = isPrivilegedOversightUser(req);
    if (!privileged && !userSotkId) {
      return res.status(403).json({
        success: false,
        message: 'SOTK pengguna tidak terdeteksi untuk memperbarui kegiatan.'
      });
    }

    // [Oultra29] Sinkronkan field penting ke extra_data agar formatRowOutput konsisten
    const extraSyncMap = {
      pekerjaan: ['pekerjaan', 'nama_pekerjaan', 'judul_pekerjaan'],
      lokasi: ['lokasi', 'lokasi_pekerjaan'],
      nomor_kontrak: ['nomor_kontrak', 'nomor_spk'],
      tanggal_kontrak: ['tanggal_kontrak', 'tanggal_spk'],
      tanggal_selesai_kontrak: ['tanggal_selesai_kontrak', 'tanggal_selesai'],
      pagu_anggaran: ['pagu_anggaran'],
      sumber_dana: ['sumber_dana'],
      kode_sub_kegiatan: ['kode_sub_kegiatan'],
      kode_rekening: ['kode_rekening'],
      sub_kegiatan: ['sub_kegiatan']
    };

    const extraPatch = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined && extraSyncMap[field]) {
        const syncedVal = field === 'pagu_anggaran'
          ? (body[field] === '' || body[field] === null ? null : Number(String(body[field]).replace(/,/g, '')))
          : body[field];
        for (const k of extraSyncMap[field]) {
          extraPatch[k] = syncedVal;
        }
      }
    }

    if (Object.keys(extraPatch).length > 0) {
      params.push(JSON.stringify(extraPatch));
      setClauses.push(`extra_data = COALESCE(extra_data, '{}'::jsonb) || $${params.length}::jsonb`);
    }

    let sotkCondition = '';
    if (!privileged) {
      params.push(Number(userSotkId));
      sotkCondition = ` AND sotk_id = $${params.length}::integer`;
    }

    const sql = `
      UPDATE kegiatan
      SET ${setClauses.join(', ')}
      WHERE id = $${idParamIdx}::integer${sotkCondition}
      RETURNING id
    `;

    const result = await pool.query(sql, params);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kegiatan tidak ditemukan atau tidak memiliki akses pada SOTK ini.'
      });
    }

    const updatedId = result.rows[0].id;
    let formattedRow = null;
    if (typeof BASE_SELECT_QUERY !== 'undefined') {
      const fullRes = await pool.query(`${BASE_SELECT_QUERY} WHERE k.id = $1::integer`, [updatedId]);
      if (fullRes.rows.length > 0) {
        formattedRow = typeof formatRowOutput === 'function' ? formatRowOutput(fullRes.rows[0]) : fullRes.rows[0];
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Kegiatan berhasil diperbarui.',
      data: formattedRow,
      kegiatan: formattedRow
    });
  } catch (err) {
    console.error('[Oultra29] ERROR UPDATE KEGIATAN:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui kegiatan: ' + err.message
    });
  }
};

module.exports = {
  createKegiatan,
  getKegiatan,
  getKegiatanById,
  updateKegiatan,
  deleteKegiatan,
  bulkDeleteKegiatan
};
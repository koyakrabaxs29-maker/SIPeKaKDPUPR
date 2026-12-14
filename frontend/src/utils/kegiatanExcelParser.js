/**
 * Parser & Generator Template Excel/CSV Kegiatan
 * SIPeKaK DPUPR - Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import * as XLSX from "xlsx";

const NON_PEKERJAAN_KEYWORDS = [
  "perjalanan dinas",
  "belanja perjalanan dinas",
  "sppd",
  "uang harian",
  "alat tulis",
  "alat tulis kantor",
  "atk",
  "fotokopi",
  "foto copy",
  "konsumsi",
  "makan minum",
  "rapat",
  "sosialisasi",
  "bimbingan teknis",
  "bimtek",
  "honorarium",
  "sewa kendaraan",
  "belanja pegawai",
];

const isExcludedNonPekerjaan = (text) => {
  const hay = String(text || "").toLowerCase();
  if (!hay.trim()) return false;
  return NON_PEKERJAAN_KEYWORDS.some((kw) => {
    if (kw === "atk" || kw === "sppd") {
      return new RegExp("\\b" + kw + "\\b", "i").test(hay);
    }
    return hay.includes(kw);
  });
};

// Developer ID: Oultra29
const classifyPaketFromText = (
  text,
  currentBelanjaScope = "",
  fallbackTab = "perencanaan",
) => {
  const combined = `${String(text || "")} ${String(currentBelanjaScope || "")}`
    .trim()
    .toLowerCase();

  if (
    combined.includes("pengawas") ||
    combined.includes("pengawasan") ||
    combined.includes("supervisi")
  ) {
    return {
      kategori: "pengawasan",
      label: "Konsultan Pengawas",
      matched: true,
    };
  }

  if (
    combined.includes("perencana") ||
    combined.includes("perencanaan") ||
    /\bsid\b/.test(combined) ||
    /\bded\b/.test(combined) ||
    combined.includes("studi kelayakan") ||
    combined.includes("masterplan") ||
    /\bukur\b/.test(combined)
  ) {
    return {
      kategori: "perencanaan",
      label: "Konsultan Perencana",
      matched: true,
    };
  }

  if (
    combined.includes("konstruksi") ||
    combined.includes("belanja modal") ||
    combined.includes("pembangunan") ||
    combined.includes("peningkatan") ||
    combined.includes("rehabilitasi") ||
    combined.includes("normalisasi") ||
    combined.includes("pemeliharaan") ||
    combined.includes("fisik") ||
    combined.includes("seawall") ||
    combined.includes("bronjong") ||
    combined.includes("irigasi") ||
    combined.includes("perkuatan tebing")
  ) {
    return {
      kategori: "konstruksi",
      label: "Pekerjaan Konstruksi",
      matched: true,
    };
  }

  if (
    combined.includes("jasa konsultansi") ||
    combined.includes("konsultansi") ||
    combined.includes("rekayasa")
  ) {
    return {
      kategori: "perencanaan",
      label: "Konsultan Perencana",
      matched: true,
    };
  }

  if (fallbackTab === "pengawasan") {
    return {
      kategori: "pengawasan",
      label: "Konsultan Pengawas",
      matched: false,
    };
  }
  if (fallbackTab === "konstruksi") {
    return {
      kategori: "konstruksi",
      label: "Pekerjaan Konstruksi",
      matched: false,
    };
  }
  return {
    kategori: "perencanaan",
    label: "Konsultan Perencana",
    matched: false,
  };
};

const parseNumberClean = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const str = String(val ?? "").trim();
  if (!str) return 0;
  const cleaned = str
    .replace(/[^\d.,-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

const normalizeHeaderKey = (h) =>
  String(h || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const handleDownloadTemplateExcel = () => {
  const rows = [
    {
      "No.": 1,
      "No. Rek. Kegiatan": "2.10.01.2.01",
      "Judul Kegiatan": "Pengelolaan Sumber Daya Air Sungai",
      "No. Rek. Sub Kegiatan": "2.10.01.2.01.01",
      "Judul Sub Kegiatan": "Pemeliharaan Berkala Sungai dan Saluran",
      "No Rek. Belanja": "5.1.02.02.08",
      "Jenis Belanja": "Belanja Jasa Konsultansi",
      "No. Rek. Pekerjaan": "2.10.01.2.01.01.5.1.02.02.08.001",
      "Jenis Pekerjaan": "Konsultan Perencana",
      "Judul Pekerjaan": "Penyusunan SID / DED Normalisasi Saluran Primer",
      "Pagu Anggaran": 120000000,
      "Nilai Kontrak": 112500000,
    },
    {
      "No.": 2,
      "No. Rek. Kegiatan": "2.10.01.2.01",
      "Judul Kegiatan": "Pengelolaan Sumber Daya Air Sungai",
      "No. Rek. Sub Kegiatan": "2.10.01.2.01.01",
      "Judul Sub Kegiatan": "Pemeliharaan Berkala Sungai dan Saluran",
      "No Rek. Belanja": "5.1.02.02.09",
      "Jenis Belanja": "Belanja Jasa Konsultansi",
      "No. Rek. Pekerjaan": "2.10.01.2.01.01.5.1.02.02.09.001",
      "Jenis Pekerjaan": "Konsultan Pengawas",
      "Judul Pekerjaan": "Pengawasan Teknis Normalisasi Saluran Primer",
      "Pagu Anggaran": 95000000,
      "Nilai Kontrak": 89000000,
    },
    {
      "No.": 3,
      "No. Rek. Kegiatan": "2.10.01.2.01",
      "Judul Kegiatan": "Pengelolaan Sumber Daya Air Sungai",
      "No. Rek. Sub Kegiatan": "2.10.01.2.01.01",
      "Judul Sub Kegiatan": "Pemeliharaan Berkala Sungai dan Saluran",
      "No Rek. Belanja": "5.2.03.01.01",
      "Jenis Belanja": "Belanja Modal",
      "No. Rek. Pekerjaan": "2.10.01.2.01.01.5.2.03.01.01.001",
      "Jenis Pekerjaan": "Pekerjaan Konstruksi",
      "Judul Pekerjaan": "Pekerjaan Normalisasi Saluran Primer Tahap I",
      "Pagu Anggaran": 850000000,
      "Nilai Kontrak": 798500000,
    },
  ];

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Rekap Pekerjaan");
  XLSX.writeFile(wb, "template-unggah-pekerjaan-opd.xlsx");
};

const findHeaderRowIndex = (matrix) => {
  const headerHints = [
    "no_rek_kegiatan",
    "judul_kegiatan",
    "no_rek_sub_kegiatan",
    "judul_sub_kegiatan",
    "no_rek_belanja",
    "jenis_belanja",
    "no_rek_pekerjaan",
    "jenis_pekerjaan",
    "judul_pekerjaan",
    "pagu_anggaran",
    "nilai_kontrak",
    "kegiatan",
    "sub_kegiatan",
    "pekerjaan",
    "uraian",
    "rekening",
    "pagu",
    "kontrak",
  ];

  for (let i = 0; i < Math.min(matrix.length, 20); i += 1) {
    const row = Array.isArray(matrix[i]) ? matrix[i] : [];
    const normCells = row.map(normalizeHeaderKey).filter(Boolean);
    const hits = normCells.filter((cell) =>
      headerHints.some((hint) => cell === hint || cell.includes(hint)),
    ).length;
    if (hits >= 2) return i;
  }
  return 0;
};

const pickFirstValue = (record, keys) => {
  for (const k of keys) {
    if (
      record[k] !== undefined &&
      record[k] !== null &&
      String(record[k]).trim() !== ""
    ) {
      return String(record[k]).trim();
    }
  }
  return "";
};

// Developer ID: Oultra29 — Fallback pencarian angka rupiah pada record jika nama kolom bervariasi
const pickFallbackCurrencyNumber = (record = {}) => {
  const skipKeys = /^(no|nomor|no_urut|kode|no_rek|tahun|thn|volume|vol|progres|realisasi|bobot|persen|tgl|tanggal)/i;
  for (const [k, v] of Object.entries(record)) {
    if (skipKeys.test(String(k || ""))) continue;
    if (v === undefined || v === null || String(v).trim() === "") continue;
    const str = String(v).trim();
    // Hindari angka tahun 4 digit berdiri sendiri tanpa format rupiah/koma/titik ribuan
    if (/^(19|20)\d{2}$/.test(str)) continue;
    const n = parseNumberClean(str);
    if (n >= 1000) return n;
  }
  return 0;
};

const pickFirstNumber = (record, keys) => {
  for (const k of keys) {
    if (
      record[k] !== undefined &&
      record[k] !== null &&
      String(record[k]).trim() !== ""
    ) {
      const n = parseNumberClean(record[k]);
      if (n > 0) return n;
    }
  }
  return 0;
};

// Developer ID: Oultra29 — Validasi Belanja Jasa/Modal, penolakan item non-pekerjaan, & klasifikasi tahapan
const NON_PEKERJAAN_REGEX = /(alat\/bahan|alat tulis|kertas dan cover|bahan cetak|benda pos|materai|honorarium|perjalanan dinas|bantuan transportasi|biaya penginapan|uang harian|5\.1\.02\.01|5\.1\.02\.04)/i;
const BELANJA_JASA_REGEX = /(belanja jasa|konsultansi|perencanaan|pengawasan|supervisi|5\.1\.02\.02)/i;
const BELANJA_MODAL_REGEX = /(belanja modal|pembangunan|perkuatan tebing|dinding penahan|konstruksi|rehabilitasi|5\.2(\.|$))/i;

const detectJenisBelanja = (text = "", explicitJenis = "") => {
  const exp = String(explicitJenis || "").trim().toLowerCase();
  if (exp.includes("jasa")) return "Belanja Jasa";
  if (exp.includes("modal")) return "Belanja Modal";
  if (exp && !BELANJA_JASA_REGEX.test(exp) && !BELANJA_MODAL_REGEX.test(exp)) {
    return null; // Tolak jenis belanja yang bukan Jasa atau Modal
  }

  const s = String(text || "").toLowerCase();
  if (NON_PEKERJAAN_REGEX.test(s) && !BELANJA_JASA_REGEX.test(s) && !BELANJA_MODAL_REGEX.test(s)) {
    return null;
  }
  if (BELANJA_MODAL_REGEX.test(s)) return "Belanja Modal";
  if (BELANJA_JASA_REGEX.test(s)) return "Belanja Jasa";
  return null;
};

const isAllowedBelanjaItem = (text = "", explicitJenis = "") => {
  const s = String(text || "").trim();
  const exp = String(explicitJenis || "").trim();
  if (!s && !exp) return false;
  if (NON_PEKERJAAN_REGEX.test(s) && !exp) return false;
  return detectJenisBelanja(s, exp) !== null;
};

const classifyPekerjaanCategory = (text = "", activeTab = "perencanaan", explicitTahapan = "") => {
  const expTah = String(explicitTahapan || "").trim().toLowerCase();
  if (expTah.includes("perencana")) return "Perencanaan";
  if (expTah.includes("pengawas")) return "Pengawasan";
  if (expTah.includes("konstruk") || expTah.includes("fisik") || expTah.includes("modal")) return "Konstruksi";

  const s = String(text || "").toLowerCase();
  if (/(pengawasan|pengawas|supervisi)/i.test(s)) return "Pengawasan";
  if (/(perencanaan|perencana|desain|masterplan|studi|sid)/i.test(s)) return "Perencanaan";
  if (/(belanja modal|^5\.2|pembangunan|perkuatan tebing|dinding penahan|konstruksi|fisik|rehabilitasi)/i.test(s)) return "Konstruksi";

  const tab = String(activeTab || "perencanaan").toLowerCase();
  if (tab === "pengawasan") return "Pengawasan";
  if (tab === "konstruksi") return "Konstruksi";
  return "Perencanaan";
};

const parseHierarchicalMatrix = (matrix, activeTab = 'perencanaan') => {
  const headerIdx = findHeaderRowIndex(matrix);
  const headerRow = Array.isArray(matrix[headerIdx]) ? matrix[headerIdx] : [];
  const headers = headerRow.map(normalizeHeaderKey);

  let currentKegiatan = { kode: "", judul: "" };
  let currentSubKegiatan = { kode: "", judul: "" };
  let currentBelanja = { kode: "", jenis: "" };
  let autoSeq = 0;

  const results = [];

  for (let i = headerIdx + 1; i < matrix.length; i += 1) {
    const cells = Array.isArray(matrix[i]) ? matrix[i] : [];
    const hasAnyValue = cells.some((c) => String(c ?? "").trim() !== "");
    if (!hasAnyValue) continue;

    const record = {};
    headers.forEach((key, idx) => {
      if (!key) return;
      const val = cells[idx] ?? "";
      if (record[key] === undefined || String(record[key]).trim() === "") {
        record[key] = val;
      }
    });

    const rowNo = i + 1;

    const noUrutCol = pickFirstValue(record, ["no", "nomor", "no_urut"]);

    const kodeKegiatanCol = pickFirstValue(record, [
      "no_rek_kegiatan",
      "kode_rekening_kegiatan",
      "kode_kegiatan",
    ]);
    if (kodeKegiatanCol) currentKegiatan.kode = kodeKegiatanCol;

    const judulKegiatanCol = pickFirstValue(record, [
      "judul_kegiatan",
      "nama_kegiatan",
      "kegiatan",
    ]);
    if (judulKegiatanCol) {
      if (
        currentKegiatan.judul &&
        currentKegiatan.judul !== judulKegiatanCol &&
        !kodeKegiatanCol
      ) {
        currentSubKegiatan = { kode: "", judul: "" };
        currentBelanja = { kode: "", jenis: "" };
      }
      currentKegiatan.judul = judulKegiatanCol;
    }

    const kodeSubCol = pickFirstValue(record, [
      "no_rek_sub_kegiatan",
      "kode_rekening_sub_kegiatan",
      "kode_rekening_sub",
      "kode_sub_kegiatan",
      "kode_sub",
    ]);
    if (kodeSubCol) currentSubKegiatan.kode = kodeSubCol;

    const judulSubCol = pickFirstValue(record, [
      "judul_sub_kegiatan",
      "sub_kegiatan",
      "nama_sub_kegiatan",
      "subkegiatan",
    ]);
    if (judulSubCol) {
      if (
        currentSubKegiatan.judul &&
        currentSubKegiatan.judul !== judulSubCol &&
        !kodeSubCol
      ) {
        currentBelanja = { kode: "", jenis: "" };
      }
      currentSubKegiatan.judul = judulSubCol;
    }

    const kodeBelanjaCol = pickFirstValue(record, [
      "no_rek_belanja",
      "no_rekening_belanja",
      "kode_rekening_belanja",
      "kode_belanja",
    ]);
    if (kodeBelanjaCol) currentBelanja.kode = kodeBelanjaCol;

    const jenisBelanjaCol = pickFirstValue(record, [
      "jenis_belanja",
      "kelompok_belanja",
      "kategori_belanja",
      "uraian_belanja",
    ]);
    if (jenisBelanjaCol) currentBelanja.jenis = jenisBelanjaCol;

    const kodePekerjaanCol = pickFirstValue(record, [
      "no_rek_pekerjaan",
      "kode_rekening_pekerjaan",
      "kode_rekening",
      "no_rekening",
      "kode_rek",
      "rekening",
      "kode",
    ]);

    const jenisPekerjaanCol = pickFirstValue(record, [
      "jenis_pekerjaan",
      "jenis_paket",
      "kategori",
      "jenis",
    ]);

    const judulPekerjaanCol = pickFirstValue(record, [
      "judul_pekerjaan",
      "nama_pekerjaan",
      "pekerjaan",
      "nama_paket",
      "paket_pekerjaan",
      "uraian",
      "uraian_kegiatan",
      "keterangan",
    ]);

    const judulPekerjaan =
      judulPekerjaanCol ||
      (jenisPekerjaanCol
        ? `${jenisPekerjaanCol} - ${currentSubKegiatan.judul || currentKegiatan.judul || ""}`
        : "");

        const rawPaguVal = pickFirstNumber(record, [
      "pagu_anggaran",
      "pagu",
      "pagu_aktif",
      "anggaran",
      "jumlah_anggaran",
      "jumlah",
      "total",
    ]);

        const rawKontrakVal = pickFirstNumber(record, [
      "nilai_kontrak",
      "kontrak",
      "hps",
      "pagu_kontrak",
    ]);

    const effectiveKegiatanJudul = currentKegiatan.judul || currentSubKegiatan.judul;
    const effectiveSubJudul = currentSubKegiatan.judul || currentKegiatan.judul;
    const effectiveBelanjaJenis = jenisBelanjaCol || currentBelanja.jenis;
    const effectiveNoRekBelanja = kodeBelanjaCol || currentBelanja.kode;
    const effectiveNoRekPekerjaan =
      kodePekerjaanCol ||
      effectiveNoRekBelanja ||
      currentSubKegiatan.kode ||
      currentKegiatan.kode ||
      "";

    const checkText = [
      effectiveKegiatanJudul,
      effectiveSubJudul,
      effectiveBelanjaJenis,
      jenisPekerjaanCol,
      judulPekerjaan,
    ]
      .filter(Boolean)
      .join(" ");

    const isExcluded = isExcludedNonPekerjaan(checkText);
    const paketMeta = classifyPaketFromText(
      `${jenisPekerjaanCol} ${judulPekerjaan} ${effectiveBelanjaJenis}`,
      effectiveBelanjaJenis,
      (typeof activeTab === 'object' && activeTab !== null ? activeTab.value : activeTab) || 'perencanaan',
    );

    const paguVal = typeof rawPaguVal === 'number' ? rawPaguVal : pickFallbackCurrencyNumber(record);
    const kontrakVal = typeof rawKontrakVal === 'number' ? rawKontrakVal : 0;
    const paguFinal = paguVal > 0 ? paguVal : kontrakVal;
    const kontrakFinal = kontrakVal > 0 ? kontrakVal : 0; // Developer ID: Oultra29

    const issues = [];
    if (isExcluded) {
      issues.push("Diabaikan: Perjalanan dinas / ATK / belanja non-pekerjaan");
    } else {
      if (!judulPekerjaan) issues.push("Judul pekerjaan wajib diisi");
      if (!effectiveKegiatanJudul && !effectiveSubJudul) {
        issues.push("Judul kegiatan atau sub kegiatan wajib diisi");
      }
      if (paguFinal <= 0 && kontrakVal <= 0) {
        issues.push("Pagu anggaran atau nilai kontrak harus lebih dari 0");
      }
    }

    autoSeq += 1;

    results.push({
      rowNumber: rowNo,
      no_urut: noUrutCol || String(autoSeq),
      isExcluded,
      no_rek_kegiatan: currentKegiatan.kode,
      judul_kegiatan: effectiveKegiatanJudul,
      no_rek_sub_kegiatan: currentSubKegiatan.kode,
      judul_sub_kegiatan: effectiveSubJudul,
      no_rek_belanja: effectiveNoRekBelanja,
      jenis_belanja: effectiveBelanjaJenis || "-",
      no_rek_pekerjaan: effectiveNoRekPekerjaan,
      jenis_pekerjaan_label: paketMeta.label,
      kategori: paketMeta.kategori,
      judul_pekerjaan: judulPekerjaan,
      pagu_anggaran: paguFinal,
      nilai_kontrak: kontrakFinal,
      penyedia_jasa: pickFirstValue(record, [
        "penyedia_jasa",
        "penyedia",
        "pelaksana",
      ]),
      jangka_waktu: pickFirstNumber(record, [
        "jangka_waktu",
        "waktu_pelaksanaan",
        "durasi",
      ]),
      tanggal_spk:
        pickFirstValue(record, ["tanggal_spk", "tanggal_kontrak"]) || null,
      nama_ppk: pickFirstValue(record, ["nama_ppk", "ppk"]),
      pptk: pickFirstValue(record, ["pptk", "nama_pptk"]),
      issues,
    });
  }

  return results;
};

const handleFileChange = async (event) => {
  const file = event.target?.files?.[0];
  parseError.value = "";
  importSummaryMessage.value = "";
  parsedRows.value = [];

  if (!file) {
    selectedFileName.value = "";
    return;
  }

  selectedFileName.value = file.name;
  const lowerName = file.name.toLowerCase();
  const isSupported =
    lowerName.endsWith(".xlsx") ||
    lowerName.endsWith(".xls") ||
    lowerName.endsWith(".csv");

  if (!isSupported) {
    parseError.value = "Gunakan berkas Excel (.xlsx / .xls) atau CSV (.csv).";
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames?.[0];
    if (!firstSheetName) {
      parseError.value = "Sheet pada berkas tidak ditemukan.";
      return;
    }

    const sheet = workbook.Sheets[firstSheetName];
    const matrix = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      blankrows: false,
    });

    if (!Array.isArray(matrix) || matrix.length < 2) {
      parseError.value =
        "Berkas kosong atau tidak memiliki baris data di bawah baris judul kolom.";
      return;
    }

    const rows = parseHierarchicalMatrix(matrix, (typeof activeTab !== 'undefined' ? activeTab : 'perencanaan'));

    if (rows.length === 0) {
      parseError.value = "Tidak ada baris data yang dapat diproses.";
      return;
    }

    parsedRows.value = rows;
  } catch (err) {
    console.error("[Oultra29] Gagal membaca file Excel/CSV kegiatan:", err);
    const detail = err?.message ? ` (${err.message})` : "";
    parseError.value = `Gagal membaca berkas spreadsheet${detail}. Pastikan struktur kolom sesuai template atau tabel rekap kegiatan.`;
  }
};

// Developer ID: Oultra29 — Helper murni (tanpa computed reaktif di level utilitas)
export const getValidRows = (rows = []) =>
  (Array.isArray(rows) ? rows : []).filter((r) => !r.isExcluded && (!r.issues || r.issues.length === 0));

export const getExcludedRowsCount = (rows = []) =>
  (Array.isArray(rows) ? rows : []).filter((r) => Boolean(r.isExcluded)).length;

export const getInvalidRowsCount = (rows = []) =>
  (Array.isArray(rows) ? rows : []).filter((r) => !r.isExcluded && Array.isArray(r.issues) && r.issues.length > 0).length;

const normalizeCodeKey = (val) =>
  String(val || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");

export const findMatchingDpa = (row, list = []) => {
  // Developer ID: Oultra29 — Pencocokan mandiri tanpa ketergantungan endpoint SIPD/DPA
if (list.length === 0) return null;

  const subCode = normalizeCodeKey(row.no_rek_sub_kegiatan);
  const rekCode = normalizeCodeKey(
    row.no_rek_pekerjaan || row.no_rek_belanja || row.no_rek_kegiatan,
  );
  const kegCode = normalizeCodeKey(row.no_rek_kegiatan);

  if (subCode && rekCode) {
    const exactBoth = list.find(
      (d) =>
        normalizeCodeKey(d.kode_sub_kegiatan) === subCode &&
        normalizeCodeKey(d.kode_rekening) === rekCode,
    );
    if (exactBoth) return exactBoth;
  }

  if (rekCode) {
    const exactRek = list.find(
      (d) => normalizeCodeKey(d.kode_rekening) === rekCode,
    );
    if (exactRek) return exactRek;
  }

  if (subCode) {
    const exactSub = list.find(
      (d) => normalizeCodeKey(d.kode_sub_kegiatan) === subCode,
    );
    if (exactSub) return exactSub;
  }

  if (kegCode) {
    const exactKeg = list.find(
      (d) => normalizeCodeKey(d.kode_kegiatan) === kegCode,
    );
    if (exactKeg) return exactKeg;
  }

  return null;
};

export {
  NON_PEKERJAAN_KEYWORDS,
  isExcludedNonPekerjaan,
  parseNumberClean,
  handleDownloadTemplateExcel,
  parseHierarchicalMatrix
};

// Developer ID: Oultra29 — Ekstraksi matriks baris dari buffer/teks PDF untuk parser kegiatan
const stripRekeningCodesOultra29 = (text) =>
  String(text || "")
    .replace(/\b\d+(?:\s*\.\s*\d+){2,}\b/g, " ")
    .replace(/\b\d+\.\d{4,}\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const parsePdfCurrencyOultra29 = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? Math.round(val) : 0;
  const s = String(val || "").replace(/rp/gi, "").replace(/\s+/g, "").trim();
  if (!s) return 0;
  const normalized = s.includes(",")
    ? s.replace(/\./g, "").replace(",", ".")
    : s.replace(/\.(?=\d{3}(?:\D|$))/g, "");
  const num = Number(normalized.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) ? Math.round(num) : 0;
};

// Ambil seluruh nominal berformat rupiah/ribuan (mengabaikan kode rekening & koefisien desimal panjang)
const extractAmountsOultra29 = (line) => {
  const sanitized = stripRekeningCodesOultra29(line);
  const matches = [
    ...sanitized.matchAll(/(?:rp\s*)?-?\b\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?\b/gi),
  ];
  const values = [];
  for (const m of matches) {
    const rawToken = m[0];
    if (rawToken.trim().startsWith("-")) continue;
    const n = parsePdfCurrencyOultra29(rawToken);
    if (n >= 100000) values.push(n);
  }
  return values;
};

const extractPdfTextLinesOultra29 = async (input) => {
  if (typeof input === "string") {
    return input
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }
  let dataBytes = null;
  if (input instanceof ArrayBuffer) dataBytes = new Uint8Array(input);
  else if (ArrayBuffer.isView(input)) dataBytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (!dataBytes || dataBytes.length === 0) return [];

  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs").catch(() => import("pdfjs-dist"));
  if (pdfjsLib.GlobalWorkerOptions) {
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
    } catch {}
  }

  const pdfDoc = await pdfjsLib.getDocument({ data: dataBytes, useWorkerFetch: false, isEvalSupported: false }).promise;
  const lines = [];
  for (let p = 1; p <= pdfDoc.numPages; p += 1) {
    const page = await pdfDoc.getPage(p);
    const tc = await page.getTextContent();
    const rowMap = new Map();
    for (const item of tc.items || []) {
      const str = String(item?.str || "").trim();
      if (!str) continue;
      const yKey = Math.round((Array.isArray(item?.transform) ? Number(item.transform[5] || 0) : 0) / 5) * 5;
      const x = Array.isArray(item?.transform) ? Number(item.transform[4] || 0) : 0;
      if (!rowMap.has(yKey)) rowMap.set(yKey, []);
      rowMap.get(yKey).push({ x, str });
    }
    const sortedRows = [...rowMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items
          .sort((a, b) => a.x - b.x)
          .map((i) => i.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean);
    lines.push(...sortedRows);
  }
  return lines;
};

const isBoundaryLineOultra29 = (line) =>
  /^(?:5(?:\.\d+){1,5})\b/.test(line) ||
  /^jumlah\s+anggaran\s+sub\s+kegiatan/i.test(line);

// Ambil nominal pada baris kepala rekening (kolom Sesudah = angka ke-2 jika ada Sebelum & Sesudah)
// dan berhenti saat bertemu kode rekening berikutnya agar nominal tidak bocor antar-kategori
const pickScopedAccountAmountOultra29 = (lines, startIdx) => {
  const maxEnd = Math.min(lines.length, startIdx + 14);
  for (let idx = startIdx; idx < maxEnd; idx += 1) {
    const cur = lines[idx];
    if (idx > startIdx && isBoundaryLineOultra29(cur)) break;
    const amts = extractAmountsOultra29(cur);
    if (amts.length >= 2) return amts[1];
    if (amts.length === 1) return amts[0];
  }
  return 0;
};

export const extractMatrixFromPdfBuffer = async (input) => {
  const matrix = [["Kode Rekening", "Kegiatan", "Uraian Pekerjaan", "Jenis Belanja", "Kategori", "Pagu Anggaran", "Nilai Kontrak"]];
  let lines = [];
  try {
    lines = await extractPdfTextLinesOultra29(input);
  } catch (err) {
    console.error("[Oultra29] Gagal baca teks PDF:", err);
    return matrix;
  }
  if (!lines.length) {
    console.warn("[Oultra29] lines kosong");
    return matrix;
  }

  let kegiatanLabel = "";
  let subKegiatanLabel = "";
  let totalSubKegiatanSesudah = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!kegiatanLabel) {
      const mKeg = line.match(/^(?:Kegiatan\s*[:|]\s*)?(\d+\.\d+\.\d+\.\d+\.\d+)\s+(.+)$/i);
      if (mKeg) {
        let namaKeg = mKeg[2].trim();
        if (lines[i + 1] && /^\(Satu\)\s+Daerah\s+Kabupaten\/Kota/i.test(lines[i + 1]) && !namaKeg.includes("(Satu)")) {
          namaKeg = namaKeg + " " + lines[i + 1].trim();
        }
        kegiatanLabel = (mKeg[1].trim() + " " + namaKeg).replace(/\s+/g, " ").trim();
      }
    }
    if (!subKegiatanLabel) {
      const mSub = line.match(/^(?:Sub\s*Kegiatan\s*[:|]\s*)?(\d+\.\d+\.\d+\.\d+\.\d+\.\d+)\s+(.+)$/i);
      if (mSub) {
        subKegiatanLabel = (mSub[1].trim() + " " + mSub[2].trim()).replace(/\s+/g, " ").trim();
      }
    }
    if (!totalSubKegiatanSesudah && /alokasi\s+202\d|belanja\s+daerah/i.test(line)) {
      const amts = extractAmountsOultra29(line);
      if (amts.length >= 2) totalSubKegiatanSesudah = amts[1];
      else if (amts.length === 1) totalSubKegiatanSesudah = amts[0];
    }
  }
  const labelUtama = subKegiatanLabel || kegiatanLabel || "Sub Kegiatan RKA";

  let perencanaanPicked = null;
  let pengawasanPicked = null;
  let konstruksiPicked = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // 1. Perencanaan (kode rekening 5.1.02.02.008.00008 atau jasa konsultansi perencanaan)
    if (
      !perencanaanPicked &&
      (/5\s*\.\s*1\s*\.\s*02\s*\.\s*02\s*\.\s*008\s*\.\s*00008/.test(line) ||
        (/konsultansi\s+perencanaan/i.test(line) && !/^\[#\]|^\[-\]/.test(line)))
    ) {
      const pagu = pickScopedAccountAmountOultra29(lines, i);
      if (pagu > 0) {
        perencanaanPicked = {
          kode: "5.1.02.02.008.00008",
          kegiatan: labelUtama,
          uraian: "Perencanaan - " + labelUtama,
          jenisBelanja: "Belanja Jasa",
          kategori: "Perencanaan",
          pagu,
        };
      }
    }

    // 2. Pengawasan (kode rekening 5.1.02.02.008.00021 atau jasa konsultansi pengawasan)
    if (
      !pengawasanPicked &&
      (/5\s*\.\s*1\s*\.\s*02\s*\.\s*02\s*\.\s*008\s*\.\s*00021/.test(line) ||
        (/konsultansi\s+pengawasan/i.test(line) && !/^\[#\]|^\[-\]/.test(line)))
    ) {
      const pagu = pickScopedAccountAmountOultra29(lines, i);
      if (pagu > 0) {
        pengawasanPicked = {
          kode: "5.1.02.02.008.00021",
          kegiatan: labelUtama,
          uraian: "Pengawasan - " + labelUtama,
          jenisBelanja: "Belanja Jasa",
          kategori: "Pengawasan",
          pagu,
        };
      }
    }

    // 3. Konstruksi (kode rekening kepala belanja modal 5.2 / 5.2.04.02.004.00005)
    if (
      !konstruksiPicked &&
      (/5\s*\.\s*2\s*\.\s*04\s*\.\s*02\s*\.\s*004(?:\s*\.\s*00005)?/.test(line) ||
        /^5\s*\.\s*2\b.*belanja\s+modal/i.test(line))
    ) {
      const pagu = pickScopedAccountAmountOultra29(lines, i);
      if (pagu > 0) {
        const mKode = line.match(/^(5(?:\.\d+){1,5})/);
        konstruksiPicked = {
          kode: mKode ? mKode[1] : "5.2.04.02.004.00005",
          kegiatan: labelUtama,
          uraian: "Konstruksi - " + labelUtama,
          jenisBelanja: "Belanja Modal",
          kategori: "Konstruksi",
          pagu,
        };
      }
    }
  }

  for (const item of [perencanaanPicked, pengawasanPicked, konstruksiPicked]) {
    if (item && item.pagu > 0) {
      matrix.push([item.kode, item.kegiatan, item.uraian, item.jenisBelanja, item.kategori, item.pagu, 0]);
    }
  }

  // Fallback jika dokumen PDF memiliki format ringkasan anggaran tanpa rincian rekening standar
  if (matrix.length <= 1 && totalSubKegiatanSesudah > 0) {
    matrix.push(["5.2.04.02.004.00005", labelUtama, "Konstruksi - " + labelUtama, "Belanja Modal", "Konstruksi", totalSubKegiatanSesudah, 0]);
  }

  if (matrix.length <= 1) {
    console.warn("[Oultra29] 0 baris data dari PDF. Total lines:", lines.length, "Sample lines:", lines.slice(0, 15));
  }
  return matrix;
};

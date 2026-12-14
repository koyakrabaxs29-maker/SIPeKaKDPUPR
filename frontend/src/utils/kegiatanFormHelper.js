/**
 * Helper Normalisasi & Kalkulasi Formulir Kegiatan SDA
 * SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

export const parseJsonSafe = (val) => {
  if (!val) return {};
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return {};
  }
};

// Developer ID: Oultra29 — Normalisasi nilai tanggal ke format YYYY-MM-DD untuk Date Picker (<input type="date">)
export const normalizeDatePickerValue = (raw) => {
  if (!raw) return "";
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = String(raw.getMonth() + 1).padStart(2, "0");
    const d = String(raw.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const str = String(raw).trim();
  if (!str) return "";

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const dmyMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const d = String(parsed.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return "";
};

const parseIsoDateParts = (dateStr) => {
  const normalized = normalizeDatePickerValue(dateStr);
  if (!normalized) return null;
  const [y, m, d] = normalized.split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d };
};


const BULAN_ID_MAP = {
  januari: "01", jan: "01",
  februari: "02", feb: "02",
  maret: "03", mar: "03",
  april: "04", apr: "04",
  mei: "05",
  juni: "06", jun: "06",
  juli: "07", jul: "07",
  agustus: "08", agu: "08", ags: "08",
  september: "09", sep: "09", sept: "09",
  oktober: "10", okt: "10",
  november: "11", nov: "11",
  desember: "12", des: "12",
};

// Developer ID: Oultra29 — Konversi format tanggal fleksibel (ISO, DD/MM/YYYY, atau teks ID) ke YYYY-MM-DD
export const parseDateToIsoPicker = (raw) => {
  if (!raw) return "";
  const direct = normalizeDatePickerValue(raw);
  if (direct) return direct;

  const str = String(raw).trim();
  const idMatch = str.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (idMatch) {
    const day = idMatch[1].padStart(2, "0");
    const month = BULAN_ID_MAP[idMatch[2].toLowerCase()];
    const year = idMatch[3];
    if (month) return `${year}-${month}-${day}`;
  }
  return "";
};

export const cleanJudulPaket = (raw) => {
  return String(raw || "")
    .replace(/^\[\s*-\s*\]\s*[-–]?\s*/, "")
    .replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "")
    .replace(
      /\s+REHABILITASI\s+SEAWAL\s+DAN\s+BANGUNAN\s+PENGAMAN\s+PANTAI\s+LAINNYA.*$/i,
      "",
    )
    .replace(/\s+Spesifikasi\s*[:\-]?.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
};

export const parseNominalInput = (val) => {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = String(val)
    .replace(/Rp\.?/gi, "")
    .replace(/\s+/g, "")
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(",", ".");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

export const formatRupiahKegiatan = (val) => {
  const num = Number(val || 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
};

export const normalizeKategoriOption = (val) => {
  if (!val) return "Konstruksi";
  const lower = String(val).trim().toLowerCase();
  if (lower === "pengawasan") return "Pengawasan";
  if (lower === "perencanaan") return "Perencanaan";
  return "Konstruksi";
};

export const hitungTanggalSelesai = (tanggalSpk, jangkaWaktu) => {
  const parts = parseIsoDateParts(tanggalSpk);
  if (!parts || jangkaWaktu === "" || jangkaWaktu === null || jangkaWaktu === undefined) {
    return "";
  }
  const days = parseInt(jangkaWaktu, 10);
  if (Number.isNaN(days)) return "";

  const start = new Date(parts.y, parts.m - 1, parts.d);
  if (Number.isNaN(start.getTime())) return "";
  start.setDate(start.getDate() + days);

  const y = start.getFullYear();
  const m = String(start.getMonth() + 1).padStart(2, "0");
  const d = String(start.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const createInitialKegiatanForm = () => ({
  kode_program: "",
  nama_program: "",
  kode_kegiatan: "",
  kode_sub_kegiatan: "",
  nama_sub_kegiatan: "",
  kode_rekening: "",
  uraian_rekening: "",
  pagu_anggaran: 0,
  kategori: "Konstruksi",
  nama_kegiatan: "",
  sub_kegiatan: "",
  nama_pekerjaan: "",
  lokasi: "",
  nomor_kontrak: "",
  penyedia_jasa: "",
  nilai_kontrak: "",
  tahun_anggaran: "2026",
  sumber_dana: "APBD",
  tanggal_spk: "",
  jangka_waktu: "",
  nama_ppk: "",
  pptk: "",
});

export const mapDetailToKegiatanForm = (d) => {
  const extra = parseJsonSafe(d.extra_data);
  const rawTglSpk =
    d.tanggal_spk ||
    d.tanggal_kontrak ||
    extra.tanggal_spk ||
    extra.tanggal_kontrak ||
    "";
  const rawTglSelesai =
    d.tanggal_selesai ||
    d.tanggal_selesai_kontrak ||
    extra.tanggal_selesai ||
    extra.tanggal_selesai_kontrak ||
    "";

  const cleanTglSpk = normalizeDatePickerValue(rawTglSpk);
  const cleanTglSelesai = normalizeDatePickerValue(rawTglSelesai);

  let loadedJangkaWaktu = d.jangka_waktu ?? extra.jangka_waktu ?? "";
  if ((loadedJangkaWaktu === "" || loadedJangkaWaktu === null) && cleanTglSpk && cleanTglSelesai) {
    const startParts = parseIsoDateParts(cleanTglSpk);
    const endParts = parseIsoDateParts(cleanTglSelesai);
    if (startParts && endParts) {
      const sUtc = Date.UTC(startParts.y, startParts.m - 1, startParts.d);
      const eUtc = Date.UTC(endParts.y, endParts.m - 1, endParts.d);
      const diffDays = Math.round((eUtc - sUtc) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0) loadedJangkaWaktu = diffDays;
    }
  }

  const loadedNominal = parseNominalInput(d.nilai_kontrak);
  const cleanedPekerjaan = cleanJudulPaket(
    d.pekerjaan || d.nama_pekerjaan || extra.judul_pekerjaan || "",
  );

  return {
    kode_program: d.kode_program || extra.kode_program || "",
    nama_program: d.nama_program || extra.nama_program || "",
    kode_kegiatan: d.kode_kegiatan || extra.kode_kegiatan || "",
    kode_sub_kegiatan: d.kode_sub_kegiatan || extra.kode_sub_kegiatan || "",
    nama_sub_kegiatan: d.nama_sub_kegiatan || d.sub_kegiatan || d.nama_kegiatan || "",
    kode_rekening: d.kode_rekening || extra.kode_rekening || "",
    uraian_rekening: d.uraian_rekening || extra.uraian_rekening || "",
    pagu_anggaran: Number(d.pagu_anggaran || extra.pagu_anggaran || 0),
    kategori: normalizeKategoriOption(d.kategori || extra.kategori),
    nama_kegiatan: d.nama_kegiatan || extra.nama_kegiatan || "",
    sub_kegiatan: d.sub_kegiatan || extra.sub_kegiatan || "",
    nama_pekerjaan: cleanedPekerjaan,
    lokasi: d.lokasi || extra.lokasi || "",
    nomor_kontrak: d.nomor_kontrak || extra.nomor_kontrak || "",
    penyedia_jasa: d.penyedia_jasa || extra.penyedia_jasa || "",
    nilai_kontrak: loadedNominal > 0 ? String(loadedNominal) : "",
    tahun_anggaran: d.tahun_anggaran ? String(d.tahun_anggaran) : "2026",
    sumber_dana: d.sumber_dana || extra.sumber_dana || "APBD",
    tanggal_spk: cleanTglSpk,
    jangka_waktu: loadedJangkaWaktu === "" ? "" : loadedJangkaWaktu,
    nama_ppk: d.nama_ppk || d.ppk_nama || extra.nama_ppk || "",
    pptk: d.pptk || d.pptk_nama || extra.pptk || "",
  };
};

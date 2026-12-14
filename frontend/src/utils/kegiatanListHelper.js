/**
 * Helper Normalisasi & Pemformatan Rekapitulasi Kegiatan SDA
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

export const cleanJudulPaket = (raw) => {
  return String(raw || "")
    .replace(/^\[\s*-\s*\]\s*[-–]?\s*/g, "")
    .replace(/\s*\[\s*-\s*\]\s*/g, " ")
    .replace(/\s+Beban\s+(?:Jasa|Belanja|Modal|Barang|Pegawai)\b.*$/i, "")
    .replace(
      /\s+REHABILITASI\s+SEAWAL\s+DAN\s+BANGUNAN\s+PENGAMAN\s+PANTAI\s+LAINNYA.*$/i,
      "",
    )
    .replace(/\s+Spesifikasi\s*[:\-]?.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
};

export const getExtra = (item) => parseJsonSafe(item?.extra_data);

export const getKodeRek = (item) =>
  item?.kode_rekening ||
  getExtra(item).kode_rekening ||
  getExtra(item).kode_rekening_pekerjaan ||
  getExtra(item).kode_rekening_belanja ||
  "-";

export const getUraianRek = (item) =>
  item?.uraian_rekening ||
  getExtra(item).uraian_rekening ||
  getExtra(item).jenis_belanja ||
  "-";

export const getKodeSub = (item) =>
  item?.kode_sub_kegiatan ||
  getExtra(item).kode_sub_kegiatan ||
  getExtra(item).kode_rekening_sub ||
  "";

export const getKodeKeg = (item) => {
  const direct =
    item?.kode_kegiatan ||
    getExtra(item).kode_kegiatan ||
    getExtra(item).kode_rekening_kegiatan ||
    "";
  if (direct) return direct;
  const sub = getKodeSub(item);
  return sub ? sub.split(".").slice(0, 5).join(".") : "";
};

export const getNamaKeg = (item) =>
  item?.nama_kegiatan ||
  getExtra(item).nama_kegiatan ||
  getExtra(item).judul_kegiatan ||
  "-";

export const getNamaSub = (item) => {
  const rawSub =
    item?.sub_kegiatan ||
    item?.nama_sub_kegiatan ||
    getExtra(item).sub_kegiatan ||
    getExtra(item).judul_sub_kegiatan ||
    item?.nama_kegiatan ||
    "-";
  const kodeSub = getKodeSub(item);
  if (kodeSub && String(rawSub).startsWith(`${kodeSub} - `)) {
    return String(rawSub).slice(`${kodeSub} - `.length).trim();
  }
  return rawSub;
};

export const getJudulPekerjaan = (item) => {
  const raw =
    item?.pekerjaan ||
    item?.judul_pekerjaan ||
    item?.nama_pekerjaan ||
    getExtra(item).judul_pekerjaan ||
    getExtra(item).nama_pekerjaan ||
    "-";
  return cleanJudulPaket(raw) || "-";
};

export const getPaguAktifDpa = (item) => {
  const directPagu = Number(
    item?.pagu_anggaran ??
      getExtra(item).pagu_anggaran ??
      0,
  );
  return Number.isFinite(directPagu) && directPagu > 0 ? directPagu : 0;
};

export const getNilaiKontrak = (item) => {
  const hasExplicitContract =
    item?.nomor_kontrak ||
    item?.tanggal_kontrak ||
    item?.penyedia_jasa ||
    item?.pelaksana ||
    Number(item?.nilai_addendum ?? 0) > 0 ||
    Number(item?.nilai_kontrak ?? 0) > 0;

  if (!hasExplicitContract) return 0;

  const rawKontrak = Number(
    item?.nilai_addendum ?? item?.nilai_kontrak ?? 0,
  );
  if (!Number.isFinite(rawKontrak) || rawKontrak <= 0) return 0;

  const pagu = getPaguAktifDpa(item);
  if (pagu > 0 && rawKontrak > pagu) {
    return 0;
  }

  return rawKontrak;
};

export const detectKategoriPaket = (item) => {
  const extra = getExtra(item);
  const kodeRek = String(getKodeRek(item) || "").trim();
  const judulPekerjaan = String(getJudulPekerjaan(item) || "").toLowerCase();
  const rawKat = String(item?.kategori || extra?.kategori || "")
    .toLowerCase()
    .trim();
  const rawPekerjaan = String(
    item?.pekerjaan || extra?.pekerjaan || judulPekerjaan || "",
  )
    .toLowerCase()
    .trim();
  const uraianRek = String(getUraianRek(item) || "").toLowerCase();

  const hasExplicitPengawasan = /\b(pengawasan|supervisi|pengawas)\b/.test(rawPekerjaan);
  const hasExplicitPerencanaan = /\b(perencanaan|perencana|sid|ded|studi kelayakan|masterplan|desain rekayasa)\b/.test(rawPekerjaan);
  const hasExplicitKonstruksi = /\b(pembangunan|konstruksi|rehabilitasi|normalisasi|perkuatan tebing|seawall|bronjong|irigasi)\b/.test(rawPekerjaan) && !/\b(jasa\s+)?konsultansi?\b/.test(rawPekerjaan);

  if (["perencanaan", "pengawasan", "konstruksi"].includes(rawKat)) {
    if (rawKat === "pengawasan" && !hasExplicitPerencanaan && !hasExplicitKonstruksi) return "pengawasan";
    if (rawKat === "perencanaan" && !hasExplicitPengawasan && !hasExplicitKonstruksi) return "perencanaan";
    if (rawKat === "konstruksi" && !hasExplicitPengawasan && !hasExplicitPerencanaan) return "konstruksi";
  }

  const isKonsultansiPengawasan =
    /\b(pengawasan|supervisi|pengawas)\b/.test(rawPekerjaan) ||
    kodeRek.endsWith(".00021");

  const isKonsultansiPerencanaan =
    /\b(perencanaan|perencana|sid|ded|studi kelayakan|masterplan|desain rekayasa)\b/.test(
      rawPekerjaan,
    ) && !isKonsultansiPengawasan;

  const isPekerjaanFisik =
    /\b(pembangunan|konstruksi|rehabilitasi|normalisasi|perkuatan tebing|seawall|bronjong|irigasi)\b/.test(
      rawPekerjaan,
    ) &&
    !/\b(jasa\s+)?konsultansi?\b/.test(rawPekerjaan) &&
    !isKonsultansiPengawasan &&
    !isKonsultansiPerencanaan;

  if (isKonsultansiPengawasan) return "pengawasan";
  if (isKonsultansiPerencanaan) return "perencanaan";
  if (isPekerjaanFisik) return "konstruksi";

  const teksFallback = `${uraianRek} ${String(extra?.uraian_rekening || "").toLowerCase()}`;
  if (/\b(pengawasan|supervisi|pengawas)\b/.test(teksFallback) || kodeRek.endsWith(".00021")) {
    return "pengawasan";
  }
  if (/\b(perencanaan|sid|ded|studi kelayakan|masterplan|desain rekayasa)\b/.test(teksFallback) || kodeRek.endsWith(".00008")) {
    return "perencanaan";
  }

  const jenisPekerjaan = String(
    item?.jenis_pekerjaan || extra?.jenis_pekerjaan || "",
  )
    .toLowerCase()
    .trim();

  if (jenisPekerjaan.includes("perencana")) return "perencanaan";
  if (jenisPekerjaan.includes("pengawas")) return "pengawasan";
  if (jenisPekerjaan.includes("konstruksi") || jenisPekerjaan.includes("fisik")) {
    return "konstruksi";
  }

  if (kodeRek.startsWith("5.2.")) return "konstruksi";

  if (["perencanaan", "pengawasan", "konstruksi"].includes(rawKat)) {
    return rawKat;
  }

  return "konstruksi";
};

export const formatRupiahList = (val) => {
  const num = Number(val || 0);
  if (!Number.isFinite(num) || num <= 0) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDateShort = (dateStr) => {
  if (!dateStr) return "-";
  const str = String(dateStr).trim();

  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const d = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3]),
    );
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const d = new Date(str);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
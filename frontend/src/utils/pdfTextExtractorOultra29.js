/**
 * Ekstraktor Teks & Matriks PDF untuk Parser Kegiatan / RKA
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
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

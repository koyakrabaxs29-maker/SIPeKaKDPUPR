import fs from "fs";
import path from "path";

// Developer ID: Oultra29
const targetFile = path.resolve("src/utils/kegiatanExcelParser.js");
const raw = fs.readFileSync(targetFile, "utf8");
const marker = "// Developer ID: Oultra29 \u2014 Ekstraksi matriks baris dari buffer/teks PDF untuk parser kegiatan";
const cutIdx = raw.indexOf(marker);
if (cutIdx < 0) {
  throw new Error("Marker Oultra29 tidak ditemukan di kegiatanExcelParser.js");
}
const baseContent = raw.slice(0, cutIdx).trimEnd();

const pdfBlock = `// Developer ID: Oultra29 \u2014 Ekstraksi matriks baris dari buffer/teks PDF untuk parser kegiatan
const stripRekeningCodesOultra29 = (text) =>
  String(text || "")
    .replace(/\\b\\d+(?:\\s*\\.\\s*\\d+){2,}\\b/g, " ")
    .replace(/\\b\\d+\\.\\d{4,}\\b/g, " ")
    .replace(/\\s+/g, " ")
    .trim();

const parsePdfCurrencyOultra29 = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? Math.round(val) : 0;
  const s = String(val || "").replace(/rp/gi, "").replace(/\\s+/g, "").trim();
  if (!s) return 0;
  const normalized = s.includes(",")
    ? s.replace(/\\./g, "").replace(",", ".")
    : s.replace(/\\.(?=\\d{3}(?:\\D|$))/g, "");
  const num = Number(normalized.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) ? Math.round(num) : 0;
};

// Ambil seluruh nominal berformat rupiah/ribuan (mengabaikan kode rekening)
const extractAmountsOultra29 = (line) => {
  const sanitized = stripRekeningCodesOultra29(line);
  const matches = [
    ...sanitized.matchAll(/(?:rp\\s*)?-?\\b\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?\\b/gi),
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
      .replace(/\\r\\n/g, "\\n")
      .split("\\n")
      .map((l) => l.replace(/\\s+/g, " ").trim())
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
          .replace(/\\s+/g, " ")
          .trim(),
      )
      .filter(Boolean);
    lines.push(...sortedRows);
  }
  return lines;
};

const isBoundaryLineOultra29 = (line) =>
  /^(?:5(?:\\.\\d+){1,5})\\b/.test(line) ||
  /^jumlah\\s+anggaran\\s+sub\\s+kegiatan/i.test(line);

// Cari nominal pada baris saat ini atau baris lanjutan sebelum menyentuh kode rekening baru
const pickScopedAccountAmountOultra29 = (lines, startIdx) => {
  const maxEnd = Math.min(lines.length, startIdx + 20);
  let fallbackSingle = 0;
  for (let idx = startIdx; idx < maxEnd; idx += 1) {
    const cur = lines[idx];
    if (idx > startIdx && isBoundaryLineOultra29(cur)) break;
    const amts = extractAmountsOultra29(cur);
    if (amts.length >= 2) return amts[1];
    if (amts.length === 1 && !fallbackSingle) fallbackSingle = amts[0];
  }
  return fallbackSingle;
};

// Ambil seluruh item/pekerjaan Belanja Modal (5.2...) yang memiliki nominal > 0
const extractModalItemsOultra29 = (lines, labelKegiatanUtama) => {
  const items = [];
  let inModalSection = false;
  let activeKode = "5.2.04.02.004.00005";
  let activeSubUraian = "";

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^jumlah\\s+anggaran\\s+sub\\s+kegiatan/i.test(line)) break;

    if (/^5\\s*\\.\\s*2(?:\\s*\\.\\s*\\d+){0,4}\\b/.test(line) || /belanja\\s+modal/i.test(line)) {
      inModalSection = true;
      const mKode = line.match(/^(5(?:\\s*\\.\\s*\\d+){1,5})/);
      if (mKode) activeKode = mKode[1].replace(/\\s+/g, "");
    }
    if (!inModalSection) continue;

    const isDashItem = /^\\[-\\]/.test(line);
    const isSubKode6 = /^5\\s*\\.\\s*2(?:\\s*\\.\\s*\\d+){5}\\b/.test(line);

    if (isSubKode6) {
      const mKode6 = line.match(/^(5(?:\\s*\\.\\s*\\d+){5})/);
      if (mKode6) activeKode = mKode6[1].replace(/\\s+/g, "");
    }

    if (isDashItem) {
      let judulItem = line.replace(/^\\[-\\]\\s*/, "").trim();
      if (!judulItem && lines[i + 1]) {
        judulItem = lines[i + 1].trim();
      }
      let itemAmount = 0;
      for (let j = i; j < Math.min(lines.length, i + 12); j += 1) {
        const probe = lines[j];
        if (j > i && (/^\\[-\\]/.test(probe) || /^5(?:\\s*\\.\\s*\\d+){1,5}\\b/.test(probe) || /^jumlah\\s+anggaran/i.test(probe))) {
          break;
        }
        const amts = extractAmountsOultra29(probe);
        if (amts.length >= 2) {
          itemAmount = Math.max(itemAmount, amts[1]);
        } else if (amts.length === 1 && itemAmount === 0) {
          itemAmount = amts[0];
        }
      }
      if (judulItem && itemAmount > 0) {
        items.push({
          kode: activeKode,
          kegiatan: labelKegiatanUtama,
          uraian: judulItem,
          jenisBelanja: "Belanja Modal",
          kategori: "Konstruksi",
          pagu: itemAmount,
        });
      }
      activeSubUraian = judulItem;
    }
  }

  if (!items.length) {
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (/^5\\s*\\.\\s*2(?:\\s*\\.\\s*\\d+){1,5}\\b/.test(line)) {
        const pagu = pickScopedAccountAmountOultra29(lines, i);
        if (pagu > 0) {
          const mKode = line.match(/^(5(?:\\s*\\.\\s*\\d+){1,5})/);
          items.push({
            kode: mKode ? mKode[1].replace(/\\s+/g, "") : "5.2.04.02.004.00005",
            kegiatan: labelKegiatanUtama,
            uraian: activeSubUraian || ("Konstruksi - " + labelKegiatanUtama),
            jenisBelanja: "Belanja Modal",
            kategori: "Konstruksi",
            pagu,
          });
          break;
        }
      }
    }
  }

  return items;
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

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!kegiatanLabel) {
      const mKeg = line.match(/^(?:Kegiatan\\s*[:|]\\s*)?(\\d+\\.\\d+\\.\\d+\\.\\d+\\.\\d+)\\s+(.+)$/i);
      if (mKeg) {
        let namaKeg = mKeg[2].trim();
        if (lines[i + 1] && /^\\(Satu\\)\\s+Daerah\\s+Kabupaten\\/Kota/i.test(lines[i + 1]) && !namaKeg.includes("(Satu)")) {
          namaKeg = namaKeg + " " + lines[i + 1].trim();
        }
        kegiatanLabel = (mKeg[1].trim() + " " + namaKeg).replace(/\\s+/g, " ").trim();
      }
    }
    if (!subKegiatanLabel) {
      const mSub = line.match(/^(?:Sub\\s*Kegiatan\\s*[:|]\\s*)?(\\d+\\.\\d+\\.\\d+\\.\\d+\\.\\d+\\.\\d+)\\s+(.+)$/i);
      if (mSub) {
        subKegiatanLabel = (mSub[1].trim() + " " + mSub[2].trim()).replace(/\\s+/g, " ").trim();
      }
    }
  }

  // Sertakan rekening & nama kegiatan serta sub kegiatan secara utuh pada label kegiatan
  const labelKegiatanUtama =
    kegiatanLabel && subKegiatanLabel
      ? ``${kegiatanLabel} | Sub Kegiatan: `${subKegiatanLabel}`
      : subKegiatanLabel || kegiatanLabel || "Kegiatan RKA";

  let perencanaanPicked = null;
  let pengawasanPicked = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    // 1. Konsultan Perencanaan (kode rekening 5.1.02.02.008.00008 atau jasa konsultansi perencanaan)
    if (
      !perencanaanPicked &&
      (/5\\s*\\.\\s*1\\s*\\.\\s*02\\s*\\.\\s*02\\s*\\.\\s*008\\s*\\.\\s*00008/.test(line) ||
        (/konsultansi\\s+perencanaan/i.test(line) && !/^\\[#\\]|^\\[-\\]/.test(line)))
    ) {
      const pagu = pickScopedAccountAmountOultra29(lines, i);
      if (pagu > 0) {
        perencanaanPicked = {
          kode: "5.1.02.02.008.00008",
          kegiatan: labelKegiatanUtama,
          uraian: "Perencanaan - " + (subKegiatanLabel || kegiatanLabel || "Kegiatan"),
          jenisBelanja: "Belanja Jasa",
          kategori: "Perencanaan",
          pagu,
        };
      }
    }

    // 2. Konsultan Pengawasan (kode rekening 5.1.02.02.008.00021 atau jasa konsultansi pengawasan)
    if (
      !pengawasanPicked &&
      (/5\\s*\\.\\s*1\\s*\\.\\s*02\\s*\\.\\s*02\\s*\\.\\s*008\\s*\\.\\s*00021/.test(line) ||
        (/konsultansi\\s+pengawasan/i.test(line) && !/^\\[#\\]|^\\[-\\]/.test(line)))
    ) {
      const pagu = pickScopedAccountAmountOultra29(lines, i);
      if (pagu > 0) {
        pengawasanPicked = {
          kode: "5.1.02.02.008.00021",
          kegiatan: labelKegiatanUtama,
          uraian: "Pengawasan - " + (subKegiatanLabel || kegiatanLabel || "Kegiatan"),
          jenisBelanja: "Belanja Jasa",
          kategori: "Pengawasan",
          pagu,
        };
      }
    }
  }

  for (const item of [perencanaanPicked, pengawasanPicked]) {
    if (item && item.pagu > 0) {
      matrix.push([item.kode, item.kegiatan, item.uraian, item.jenisBelanja, item.kategori, item.pagu, 0]);
    }
  }

  // 3. Item/pekerjaan Belanja Modal dinamis sesuai isi masing-masing RKA/DPA
  const modalItems = extractModalItemsOultra29(lines, labelKegiatanUtama);
  for (const mItem of modalItems) {
    matrix.push([mItem.kode, mItem.kegiatan, mItem.uraian, mItem.jenisBelanja, mItem.kategori, mItem.pagu, 0]);
  }

  if (matrix.length <= 1) {
    console.warn("[Oultra29] 0 baris data dari PDF. Total lines:", lines.length, "Sample lines:", lines.slice(0, 15));
  }
  return matrix;
};`;

fs.writeFileSync(targetFile, ``${baseContent}\n\n`${pdfBlock}\n`, "utf8");
console.log("[Oultra29] extractMatrixFromPdfBuffer diperbarui dengan rekening & nama kegiatan.");

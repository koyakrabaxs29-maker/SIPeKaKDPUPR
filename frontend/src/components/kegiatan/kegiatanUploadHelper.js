/**
 * Helper Parsing Berkas Excel/PDF, Payload & Format Pratinjau Modal Kegiatan
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import * as XLSX from "xlsx";
import { parseRkaPdfBuffer } from "../../utils/rkaPdfParser"; // [Oultra29]
import { parseHierarchicalMatrix } from "../../utils/kegiatanExcelParser"; // [Oultra29]
import { formatDecimalId } from "../../utils/formatAngkaId"; // [Oultra29]

export const parseSingleFileOultra29 = async (file) => {
  const lowerName = String(file.name || "").toLowerCase();
  const isAllowed =
    lowerName.endsWith(".xlsx") ||
    lowerName.endsWith(".xls") ||
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".pdf");
  if (!isAllowed) {
    throw new Error(`Format berkas "${file.name}" tidak didukung. Gunakan .xlsx, .xls, .csv, atau .pdf.`);
  }

  const buffer = await file.arrayBuffer();
  if (lowerName.endsWith(".pdf")) {
    const rows = await parseRkaPdfBuffer(buffer);
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error(`Tidak ditemukan baris data RKA/RAB yang dapat dibaca pada PDF "${file.name}".`);
    }
    return rows;
  }

  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames?.[0];
  if (!firstSheetName) {
    throw new Error(`Sheet pada berkas "${file.name}" tidak ditemukan.`);
  }

  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: true,
  });

  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error(`Berkas "${file.name}" kosong atau tidak memiliki isi tabel.`);
  }

  return parseHierarchicalMatrix(matrix);
};

export const processIncomingFilesOultra29 = async ({
  fileList,
  currentRows = [],
  currentNames = [],
}) => {
  const files = Array.from(fileList || []);
  if (!files.length) {
    return {
      rows: [...currentRows],
      names: [...currentNames],
      error: "",
    };
  }

  const errors = [];
  const aggregatedRows = [...currentRows];
  const updatedNames = [...currentNames];

  for (const file of files) {
    try {
      const rows = await parseSingleFileOultra29(file);
      const taggedRows = rows.map((r) => ({
        ...r,
        _sourceFile: file.name,
        sumber_file: r.sumber_file || file.name,
      }));
      aggregatedRows.push(...taggedRows);
      if (!updatedNames.includes(file.name)) {
        updatedNames.push(file.name);
      }
    } catch (err) {
      console.error("[Oultra29] Gagal membaca berkas:", file.name, err);
      errors.push(`${file.name}: ${err?.message || "Gagal memproses berkas."}`);
    }
  }

  return {
    rows: aggregatedRows,
    names: updatedNames,
    error: errors.join(" | "),
  };
};

export const buildKegiatanUploadPayloadOultra29 = (row = {}) => ({
  ...row,
  developer_id: "Oultra29",
});

export const formatRupiahPreviewOultra29 = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return "Rp 0";
  return `Rp ${parseDecimalId(num)}`;
};

/**
 * Helper Bersama Normalisasi Angka, Mata Uang & Kode Parser Dokumen
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

export const parseNumberCleanOultra29 = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (val === null || val === undefined) return 0;
  let str = String(val).trim();
  if (!str || str === "-") return 0;
  str = str.replace(/rp\.?/gi, "").replace(/\s+/g, "");
  if (/^-?[0-9]{1,3}(\.[0-9]{3})+(,[0-9]+)?$/.test(str)) {
    str = str.replace(/\./g, "").replace(",", ".");
  } else if (/^-?[0-9]{1,3}(,[0-9]{3})+(\.[0-9]+)?$/.test(str)) {
    str = str.replace(/,/g, "");
  } else if (/^-?[0-9]+,[0-9]+$/.test(str)) {
    str = str.replace(",", ".");
  } else {
    str = str.replace(/[^0-9.-]/g, "");
  }
  const num = parseFloat(str);
  return Number.isFinite(num) ? num : 0;
};

export const parseCurrencyValueOultra29 = (rawStr) => {
  if (typeof rawStr === "number") return Number.isFinite(rawStr) ? rawStr : 0;
  if (!rawStr) return 0;
  const cleaned = String(rawStr)
    .replace(/rp\.?/gi, "")
    .replace(/[^0-9.,-]/g, "")
    .trim();
  if (!cleaned || cleaned === "-") return 0;
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let normalized = cleaned;
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (lastComma > -1) {
    const afterComma = cleaned.slice(lastComma + 1);
    if (/^\d{1,2}$/.test(afterComma)) {
      normalized = cleaned.replace(/,/g, ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (lastDot > -1) {
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      normalized = cleaned.replace(/\./g, "");
    } else if (parts.length === 2 && /^\d{3}$/.test(parts[1])) {
      normalized = cleaned.replace(/\./g, "");
    }
  }
  const val = parseFloat(normalized);
  return Number.isFinite(val) ? val : 0;
};

export const stripRekeningCodesOultra29 = (text) =>
  String(text || "")
    .replace(/\b5(?:\s*\.\s*\d+){1,5}\b/g, " ")
    .replace(/\b\d{1,2}(?:\.\d{1,3}){2,}\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const normalizeHeaderKeyOultra29 = (h) =>
  String(h || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const normalizeCodeKeyOultra29 = (val) =>
  String(val || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

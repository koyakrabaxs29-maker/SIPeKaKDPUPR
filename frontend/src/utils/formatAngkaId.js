/**
 * Helper Format & Parse Angka Desimal Indonesia (Titik Ribuan, Koma Desimal)
 * Developer ID: Oultra29
 */

export const parseDecimalId = (raw) => {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : 0;
  }
  if (raw === null || raw === undefined) return 0;

  let str = String(raw).trim();
  if (!str) return 0;

  str = str.replace(/\s+/g, "").replace(/^rp\.?/i, "");
  if (!str) return 0;

  const isNegative = str.startsWith("-");
  str = str.replace(/-/g, "");

  if (str.includes(",")) {
    const parts = str.split(",");
    const intRaw = parts[0] || "0";
    const decRaw = parts.slice(1).join("");
    const cleanInt = intRaw.split(".").join("").replace(/[^0-9]/g, "") || "0";
    const cleanDec = decRaw.replace(/[^0-9]/g, "");
    const combined = cleanDec ? `${cleanInt}.${cleanDec}` : cleanInt;
    const num = Number(combined);
    if (!Number.isFinite(num)) return 0;
    return isNegative ? -num : num;
  }

  if (str.includes(".")) {
    const dotParts = str.split(".");
    const lastPart = dotParts[dotParts.length - 1] || "";
    if (dotParts.length === 2 && lastPart.length > 0 && lastPart.length <= 2) {
      const intPart = (dotParts[0] || "0").replace(/[^0-9]/g, "") || "0";
      const decPart = lastPart.replace(/[^0-9]/g, "");
      const num = Number(`${intPart}.${decPart}`);
      if (!Number.isFinite(num)) return 0;
      return isNegative ? -num : num;
    }
    const cleanInt = dotParts.join("").replace(/[^0-9]/g, "") || "0";
    const num = Number(cleanInt);
    if (!Number.isFinite(num)) return 0;
    return isNegative ? -num : num;
  }

  const cleanOnly = str.replace(/[^0-9]/g, "");
  if (!cleanOnly) return 0;
  const num = Number(cleanOnly);
  if (!Number.isFinite(num)) return 0;
  return isNegative ? -num : num;
};

export const formatDecimalId = (value, decimals = 2) => {
  const num = parseDecimalId(value);
  return num.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

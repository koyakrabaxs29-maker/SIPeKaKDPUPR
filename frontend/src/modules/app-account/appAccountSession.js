/**
 * Sesi, Peran & Identitas Seluruh Akun Pengguna Aplikasi (Operasional / Bidang / Sekretariat)
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { isOultraThreatHunterUserOultra29, readStoredSessionUserOultra29, filterNavItemsForThreatHunterOultra29 } from "../threat-hunter/threatHunterSession.js"; // [Oultra29]

export const getAppUserProfileOultra29 = (fallbackUser = null) => {
  const u = fallbackUser || readStoredSessionUserOultra29() || {};
  return u && typeof u === "object" ? u : {};
};

export const isStandardAppUserOultra29 = (user = null) => {
  const u = user || readStoredSessionUserOultra29();
  if (!u || typeof u !== "object") return false;
  return !isOultraThreatHunterUserOultra29(u);
};

export const normalizeAppUserRoleOultra29 = (user = null) => {
  const u = getAppUserProfileOultra29(user);
  if (isOultraThreatHunterUserOultra29(u)) return "THREAT_HUNTER";
  const rawRole = String(u.role || u.role_key || u.peran || "USER").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_");
  return rawRole || "USER";
};

export const filterNavItemsForAppUserOultra29 = (items = [], user = null) => {
  const isHunter = isOultraThreatHunterUserOultra29(user);
  return filterNavItemsForThreatHunterOultra29(items, isHunter);
};

export const formatAppUserLabelOultra29 = (user = null) => {
  const u = getAppUserProfileOultra29(user);
  const label = u.nama_lengkap || u.nama || u.nip || "";
  if (label) return String(label);
  return isOultraThreatHunterUserOultra29(u) ? "Oultra Threat Hunter" : "Pengguna Aplikasi";
};

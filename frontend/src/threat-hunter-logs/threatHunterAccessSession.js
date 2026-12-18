/**
 * Sesi, Akses & Identitas Akun Khusus Oultra Threat Hunter
 * Login menggunakan username (tanpa NIP): oultra.hunter29
 * Pemantauan akses, pelacakan aktivitas/anomali, dan pembacaan log akses
 * Developer ID / Signature: Oultra29
 */

export const THREAT_HUNTER_USERNAME_OULTRA29 = "oultra.hunter29";

export const readStoredSessionUserOultra29 = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user || parsed?.data || parsed || null;
  } catch {
    return null;
  }
};

export const isOultraThreatHunterUserOultra29 = (user = null) => {
  const u = user || readStoredSessionUserOultra29();
  if (!u || typeof u !== "object") return false;
  const namaStr = String(u.nama_lengkap || u.name || "").trim().toLowerCase();
  const jabatanStr = String(u.jabatan || u.jabatan_kegiatan || u.jabatan_struktural || "").toLowerCase();
  const userOrNipStr = String(u.username || u.nip || "").trim().toLowerCase();
  const roleStr = String(u.role || u.role_key || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  return (
    userOrNipStr === THREAT_HUNTER_USERNAME_OULTRA29 ||
    namaStr === "oultra threat hunter" ||
    roleStr === "OULTRATHREATHUNTER" ||
    roleStr === "THREATHUNTER" ||
    jabatanStr.includes("threat hunter")
  );
};

export const canAccessThreatHunterLogOultra29 = (user = null) => isOultraThreatHunterUserOultra29(user);

export const filterNavItemsForThreatHunterOultra29 = (items = [], isThreatHunter = false) => {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => {
    if (item?.to === "/log-access") return Boolean(isThreatHunter);
    return true;
  });
};
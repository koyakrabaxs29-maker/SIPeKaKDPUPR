/**
 * Helper Pemisahan Peran (Oultra Threat Hunter / SuperAdmin vs Seluruh Akun Pengguna Aplikasi)
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

export const normalizeRoleKeyOultra29 = (userOrRole) => {
  const raw =
    typeof userOrRole === "string"
      ? userOrRole
      : userOrRole?.role_key || userOrRole?.role || userOrRole?.peran || userOrRole?.jabatan_kegiatan || "";
  return String(raw).trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
};

export const isSuperAdminRoleOultra29 = (userOrRole) => {
  if (userOrRole && typeof userOrRole === "object" && userOrRole.is_superadmin === true) {
    return true;
  }
  const key = normalizeRoleKeyOultra29(userOrRole);
  return (
    key === "SUPER_ADMIN" ||
    key === "SUPERADMIN" ||
    key === "ROOT_ADMIN" ||
    key === "ROOTADMIN" ||
    key === "OULTRA_THREAT_HUNTER" ||
    key === "OULTRATHREATHUNTER"
  );
};

export const isOperationalAdminRoleOultra29 = (userOrRole) => {
  if (isSuperAdminRoleOultra29(userOrRole)) return false;
  const key = normalizeRoleKeyOultra29(userOrRole);
  return (
    key.includes("ADMIN") ||
    key.includes("SEKRETARIAT") ||
    key.includes("CIPTA_KARYA") ||
    key.includes("BIDANG") ||
    key.includes("KEUANGAN") ||
    key === "PA"
  );
};

export const isStandardAppRoleOultra29 = (userOrRole) => {
  if (!userOrRole) return false;
  return !isSuperAdminRoleOultra29(userOrRole);
};

export const getAppRoleCategoryOultra29 = (userOrRole) => {
  if (isSuperAdminRoleOultra29(userOrRole)) return "THREAT_HUNTER";
  if (isOperationalAdminRoleOultra29(userOrRole)) return "OPERATIONAL_ADMIN";
  const key = normalizeRoleKeyOultra29(userOrRole);
  if (key.includes("PPK") || key.includes("PPTK") || key === "KPA") return "STRUCTURAL_TECHNICAL";
  return "APP_USER";
};

// [Oultra29] Deteksi role Super Admin untuk subjudul banner
export function isSuperAdminUser(userOrAuth = null) {
  const rawUser =
    userOrAuth ??
    (() => {
      try {
        return JSON.parse(localStorage.getItem("user") || "null");
      } catch {
        return null;
      }
    })();

  const role = String(
    rawUser?.role ??
      rawUser?.role_name ??
      rawUser?.level ??
      localStorage.getItem("role") ??
      ""
  )
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  const username = String(rawUser?.username ?? rawUser?.nip ?? "")
    .trim()
    .toUpperCase();

  return role === "SUPER_ADMIN" || role === "SUPERADMIN" || username === "OULTRA|29";
}
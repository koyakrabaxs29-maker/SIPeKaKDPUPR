// [Oultra29] Bersihkan sesi auth & sinkronkan status role banner
export function clearAuthSession() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("signature");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
  } catch {
    // Abaikan error storage pada mode terbatas
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("oultra29:auth-changed"));
  }
}
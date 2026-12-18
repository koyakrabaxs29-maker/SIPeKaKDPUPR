/**
 * Helper Konsol Oultra Threat Hunter & Audit Log Akses
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

export const buildLocationTelemetryOultra29 = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const offsetMin = -new Date().getTimezoneOffset();
    const sign = offsetMin >= 0 ? "+" : "-";
    const absMin = Math.abs(offsetMin);
    const utcStr = `UTC${sign}${String(Math.floor(absMin / 60)).padStart(2, "0")}:${String(absMin % 60).padStart(2, "0")}`;
    const lang = navigator.language || (navigator.languages && navigator.languages[0]) || "id-ID";
    const screenSig = `${window.screen?.width || 0}x${window.screen?.height || 0}@${window.devicePixelRatio || 1}`;
    const platform = navigator.platform || "UnknownPlatform";
    const fpRaw = `${tz}|${utcStr}|${lang}|${platform}|${screenSig}|${navigator.hardwareConcurrency || 0}`;
    let hash = 2166136261;
    for (let i = 0; i < fpRaw.length; i++) {
      hash ^= fpRaw.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const fpHex = (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
    return {
      timezone: tz,
      locale: lang,
      device_fingerprint: `DEV-${fpHex}`,
      access_location: `${tz} (${utcStr}) • ${lang} • FP:${fpHex}`,
    };
  } catch {
    return {
      timezone: "Asia/Jakarta",
      locale: "id-ID",
      device_fingerprint: "DEV-UNKNOWN",
      access_location: "Detected Timezone & Device",
    };
  }
};

export const resolveAccessLocationOultra29 = (item) => {
  if (item?.access_location && String(item.access_location).trim()) {
    return String(item.access_location).trim();
  }
  const fallback = buildLocationTelemetryOultra29();
  return `${fallback.access_location} (IP-Independent)`;
};

export const formatLogWaktuOultra29 = (iso) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const statusLabelTextOultra29 = (item) => {
  if (
    item?.is_illegal ||
    item?.event_type === "ILLEGAL_ACCESS" ||
    item?.event_type === "BRUTE_FORCE_BLOCKED"
  ) {
    return item.event_type === "BRUTE_FORCE_BLOCKED"
      ? "BRUTE FORCE / PAKSA"
      : "ILLEGAL ACCESS";
  }
  if (item?.event_type === "LOGIN_FAILED" || item?.event_type === "MFA_FAILED") {
    return "LOGIN FAILED";
  }
  return "LOGIN SUCCESS";
};

export const badgeStatusOultra29 = (item) => {
  if (
    item?.is_illegal ||
    item?.event_type === "ILLEGAL_ACCESS" ||
    item?.event_type === "BRUTE_FORCE_BLOCKED"
  ) {
    return {
      label: statusLabelTextOultra29(item),
      cls: "bg-rose-950/80 text-rose-300 border-rose-500/40",
      dot: "bg-rose-400",
    };
  }
  if (item?.event_type === "LOGIN_FAILED" || item?.event_type === "MFA_FAILED") {
    return {
      label: statusLabelTextOultra29(item),
      cls: "bg-amber-950/80 text-amber-300 border-amber-500/40",
      dot: "bg-amber-400",
    };
  }
  return {
    label: statusLabelTextOultra29(item),
    cls: "bg-emerald-950/80 text-emerald-300 border-emerald-500/40",
    dot: "bg-emerald-400",
  };
};

export const escapeCsvCellOultra29 = (val) => {
  const str = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const downloadLogsCsvOultra29 = (logs = [], activeFilter = "ALL") => {
  if (!Array.isArray(logs) || !logs.length) {
    window.alert("No Access Log records available to download.");
    return;
  }

  const headers = [
    "ID",
    "Time",
    "Status",
    "Event Type",
    "Full Name",
    "NIP",
    "Role Key",
    "Device IP",
    "User IP",
    "Network IP",
    "Access Location",
    "Device Info",
    "Description",
    "Method",
    "Endpoint",
    "Status Code",
  ];

  const rows = logs.map((item) => [
    item.id ?? "",
    formatLogWaktuOultra29(item.created_at),
    statusLabelTextOultra29(item),
    item.event_type || "",
    item.nama_lengkap || "",
    item.nip || "",
    item.role_key || "",
    item.ip_perangkat || "",
    item.ip_pengguna || "",
    item.ip_jaringan || "",
    resolveAccessLocationOultra29(item),
    item.device_info || "",
    item.keterangan || "",
    item.method || "",
    item.endpoint || "",
    item.status_code ?? "",
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows].map((r) => r.map(escapeCsvCellOultra29).join(",")).join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  link.href = url;
  link.download = `access-logs-sipekak-${String(activeFilter || "ALL").toLowerCase()}-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const computeSecurityHealthScoreOultra29 = (summary = {}) => {
  const total = Number(summary?.total || 0);
  const threats = Number(summary?.illegal || 0) + Number(summary?.failed || 0);
  if (total === 0) return 100;
  return Math.max(0, Math.round(((total - threats) / total) * 100));
};

export const formatLogDescriptionOultra29 = (desc) => {
  const raw = String(desc || "").trim();
  if (!raw) return "-";
  if (raw === "Login berhasil masuk ke sistem.") {
    return "Successfully logged into the system.";
  }
  const rbacPrefix = "Percobaan menerobos modul terlarang (RBAC violation) oleh peran ";
  if (raw.startsWith(rbacPrefix)) {
    const rolePart = raw.slice(rbacPrefix.length).trim();
    return `Attempted to access restricted module (RBAC violation) by role ${rolePart}`;
  }
  return raw
    .replaceAll("Login berhasil masuk ke sistem.", "Successfully logged into the system.")
    .replaceAll("Percobaan menerobos modul terlarang (RBAC violation) oleh peran", "Attempted to access restricted module (RBAC violation) by role")
    .replaceAll("Perangkat Lokal", "Local Device");
};
// [Oultra29] Normalisasi penuh label tanggal, identitas, IP/perangkat & deskripsi log ke Bahasa Inggris
export const translateThreatHunterTextOultra29 = (val) => {
  if (val === null || val === undefined) return "";
  let s = String(val);
  if (!s) return "";

  const exactMap = new Map([
    ["Log Akses & Pemantauan Intrusi", "Access Log & Intrusion Monitoring"],
    ["Anonim / Tidak Dikenal", "Anonymous / Unknown"],
    ["Tanpa Identitas", "No Identity"],
    ["Uji Coba Oultra29", "Oultra29 Test"],
    ["Perangkat Lokal", "Local Device"],
    ["Browser/Client Lainnya", "Other Browser/Client"],
    ["Percobaan login gagal: kata sandi salah.", "Failed login attempt: wrong password."],
    ["Unauthorized access attempt to a protected API without an authentication token.", "Forced access to protected API without authentication token."],
    ["Test insert log akses via skrip diagnosa Oultra29", "Test access log insert via Oultra29 diagnostic script"],
    ["Login berhasil masuk ke sistem.", "Successfully logged into the system."],
    ["Zona Waktu & Perangkat Terdeteksi", "Detected Timezone & Device"]
  ]);

  if (exactMap.has(s.trim())) {
    const trimmed = s.trim();
    return s.replace(trimmed, exactMap.get(trimmed));
  }

  for (const [idStr, enStr] of exactMap.entries()) {
    if (s.includes(idStr)) {
      s = s.split(idStr).join(enStr);
    }
  }

  const monthMap = [
    [/\bJan\b/g, "Jan"],
    [/\bFeb\b/g, "Feb"],
    [/\bMar\b/g, "Mar"],
    [/\bApr\b/g, "Apr"],
    [/\bMei\b/g, "May"],
    [/\bJun\b/g, "Jun"],
    [/\bJul\b/g, "Jul"],
    [/\bAgu\b/g, "Aug"],
    [/\bSep\b/g, "Sep"],
    [/\bOkt\b/g, "Oct"],
    [/\bNov\b/g, "Nov"],
    [/\bDes\b/g, "Dec"]
  ];
  for (const [rx, rep] of monthMap) {
    s = s.replace(rx, rep);
  }

  s = s
    .replaceAll("Publik:", "Public:")
    .replaceAll("Koneksi (", "Connection (")
    .replaceAll("Percobaan menerobos modul terlarang (RBAC violation) oleh peran", "Attempted to access restricted module (RBAC violation) by role");

  return s;
};
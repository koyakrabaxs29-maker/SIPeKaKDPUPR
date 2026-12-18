function isPrivateOrLocalIpOultra29(ip = "") {
  const clean = String(ip || "").split(",")[0].trim().replace(/^::ffff:/, "");
  if (!clean || clean === "::1") return true;
  if (/^127./.test(clean)) return true;
  if (/^10./.test(clean)) return true;
  if (/^192.168./.test(clean)) return true;
  if (/^172.(1[6-9]|2d|3[0-1])./.test(clean)) return true;
  if (/^fc00:|^fd00:|^fe80:/i.test(clean)) return true;
  return false;
}

function formatTimezoneRegionOultra29(tz = "") {
  const t = String(tz || "").trim();
  if (!t) return "";
  if (t === "Asia/Jakarta") return "Asia/Jakarta (WIB)";
  if (t === "Asia/Pontianak") return "Asia/Pontianak (WIB)";
  if (t === "Asia/Makassar") return "Asia/Makassar (WITA)";
  if (t === "Asia/Jayapura") return "Asia/Jayapura (WIT)";
  return t;
}

async function lookupGeoIpOultra29(ip = "") {
  if (isPrivateOrLocalIpOultra29(ip)) return null;
  if (typeof fetch !== "function") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    const cleanIp = encodeURIComponent(String(ip).split(",")[0].trim().replace(/^::ffff:/, ""));
    const res = await fetch(`https://ipwho.is/${cleanIp}`, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.success === false) return null;
    const coords =
      typeof data.latitude === "number" && typeof data.longitude === "number"
        ? `${data.latitude.toFixed(5)}, ${data.longitude.toFixed(5)}`
        : "";
    const place = [data.city, data.region, data.country].filter(Boolean).join(", ");
    const isp = data.connection?.isp || data.connection?.org || "";
    return { coords, place, isp };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveAccessLocationOultra29(req, payload = {}) {
  const h = req?.headers || {};
  const body = req?.body || {};
  const q = req?.query || {};

  const latRaw = payload.latitude ?? payload.lat ?? body.latitude ?? body.lat ?? h["x-lat"] ?? h["x-latitude"] ?? q.lat ?? q.latitude;
  const lonRaw = payload.longitude ?? payload.lon ?? payload.lng ?? body.longitude ?? body.lon ?? body.lng ?? h["x-lon"] ?? h["x-longitude"] ?? h["x-lng"] ?? q.lon ?? q.longitude ?? q.lng;
  const accRaw = payload.accuracy ?? payload.acc ?? body.accuracy ?? body.acc ?? h["x-accuracy"] ?? h["x-acc"] ?? q.acc ?? q.accuracy;

  const lat = latRaw !== undefined && latRaw !== null && latRaw !== "" ? Number(latRaw) : NaN;
  const lon = lonRaw !== undefined && lonRaw !== null && lonRaw !== "" ? Number(lonRaw) : NaN;
  const acc = accRaw !== undefined && accRaw !== null && accRaw !== "" ? Number(accRaw) : NaN;

  const explicitLoc =
    payload.access_location ||
    payload.accessLocation ||
    h["x-access-location"] ||
    h["x-device-location"];

  const tz = formatTimezoneRegionOultra29(payload.timezone || body.timezone || h["x-timezone"] || q.tz);
  const locale = payload.locale || body.locale || h["x-locale"] || q.locale || (h["accept-language"] ? String(h["accept-language"]).split(",")[0] : "");
  const fp = payload.device_fingerprint || body.device_fingerprint || h["x-device-fingerprint"] || q.fp;

  if (!Number.isNaN(lat) && !Number.isNaN(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    const coordStr = `GPS: ${lat.toFixed(6)}, ${lon.toFixed(6)}` + (!Number.isNaN(acc) ? ` (±${Math.round(acc)}m)` : "");
    return [coordStr, explicitLoc, tz, locale, fp]
      .map((v) => (v ? String(v).trim() : ""))
      .filter(Boolean)
      .join(" • ");
  }

  if (explicitLoc && String(explicitLoc).trim()) {
    return [String(explicitLoc).trim(), tz, locale, fp]
      .map((v) => (v ? String(v).trim() : ""))
      .filter(Boolean)
      .join(" • ");
  }

  const forwardedIp = String(h["x-forwarded-for"] || h["x-real-ip"] || h["cf-connecting-ip"] || "").split(",")[0].trim();
  const socketIp = String(req?.ip || req?.socket?.remoteAddress || "").replace(/^::ffff:/, "");
  const candidateIp = forwardedIp || socketIp;
  const geo = await lookupGeoIpOultra29(candidateIp);

  const parts = [
    h["cf-ipcity"] || h["x-city"] || h["x-vercel-ip-city"] || geo?.place || "",
    geo?.coords ? `Est. ${geo.coords}` : "",
    geo?.isp ? `ISP: ${geo.isp}` : "",
    tz,
    locale,
    fp,
    isPrivateOrLocalIpOultra29(candidateIp) ? "LAN/Local (No GPS)" : "",
  ]
    .map((v) => (v ? String(v).trim() : ""))
    .filter(Boolean);

  if (parts.length > 0) return parts.join(" • ");
  const ua = String(h["user-agent"] || "").trim();
  return ua ? "Host/Env: " + ua.slice(0, 64) : "Lokasi Perangkat Tidak Diketahui";
}

/**
 * Utility Pencatatan Log Akses & Pelacakan IP - SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
const os = require("os");
const { PrismaClient } = require("@prisma/client");
const prisma = global.__oultraPrisma || new PrismaClient();
global.__oultraPrisma = prisma;

let tableEnsured = false;

const ensureAccessLogTable = async () => {
  if (tableEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "access_log" (
        "id" SERIAL PRIMARY KEY,
        "user_id" INTEGER,
        "nip" TEXT,
        "nama_lengkap" TEXT,
        "role_key" TEXT,
        "event_type" TEXT NOT NULL DEFAULT 'LOGIN_SUCCESS',
        "severity" TEXT NOT NULL DEFAULT 'INFO',
        "is_illegal" BOOLEAN NOT NULL DEFAULT FALSE,
        "status_code" INTEGER NOT NULL DEFAULT 200,
        "endpoint" TEXT,
        "method" TEXT,
        "ip_perangkat" TEXT,
        "ip_pengguna" TEXT,
        "ip_jaringan" TEXT,
        "access_location" TEXT,
        "user_agent" TEXT,
        "device_info" TEXT,
        "keterangan" TEXT,
        "developer_id" TEXT DEFAULT 'Oultra29',
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "access_log" ADD COLUMN IF NOT EXISTS "access_location" TEXT;
    `);
    tableEnsured = true;
  } catch (err) {
    console.warn("[Oultra29] Gagal memastikan tabel access_log:", err.message);
  }
};

const normalizeIp = (raw) => {
  if (!raw) return "";
  let ip = String(raw).split(",")[0].trim();
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  if (ip === "::1") ip = "127.0.0.1 (Localhost IPv6)";
  return ip;
};

const getServerNetworkIps = () => {
  try {
    const nets = os.networkInterfaces();
    const list = [];
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] || []) {
        if (!net.internal && net.family === "IPv4") {
          list.push(`${net.address} (${name})`);
        }
      }
    }
    return list.join(", ") || "127.0.0.1";
  } catch {
    return "127.0.0.1";
  }
};

const parseDeviceSummary = (ua = "") => {
  const s = String(ua);
  let browser = "Browser/Client Lainnya";
  if (/Edg\//i.test(s)) browser = "Microsoft Edge";
  else if (/Chrome\//i.test(s) && !/Chromium/i.test(s)) browser = "Google Chrome";
  else if (/Firefox\//i.test(s)) browser = "Mozilla Firefox";
  else if (/Safari\//i.test(s) && !/Chrome/i.test(s)) browser = "Apple Safari";
  else if (/Postman|curl|axios|python|node/i.test(s)) browser = "API Script / Automated Tool";

  let osName = "OS Tidak Dikenal";
  if (/Windows NT 10/i.test(s)) osName = "Windows 10/11";
  else if (/Windows/i.test(s)) osName = "Windows";
  else if (/Android/i.test(s)) osName = "Android";
  else if (/iPhone|iPad|iOS/i.test(s)) osName = "iOS";
  else if (/Mac OS X/i.test(s)) osName = "macOS";
  else if (/Linux/i.test(s)) osName = "Linux";

  return `${browser} • ${osName}`;
};

const extractClientNetworkMetadata = async (req) => {
  const body = req?.body || {};
  const headers = req?.headers || {};

  const forwardedRaw = headers["x-forwarded-for"] || headers["x-real-ip"] || headers["cf-connecting-ip"] || "";
  const socketIp = normalizeIp(req?.ip || req?.socket?.remoteAddress || req?.connection?.remoteAddress || "");
  const forwardedIp = normalizeIp(forwardedRaw);

  const ipPengguna = forwardedIp || socketIp || "Tidak Terdeteksi";

  const rawDeviceIp = String(
    headers["x-device-ip"] || body.device_ip || body.local_ip || ""
  ).trim();
  const ipPerangkat = rawDeviceIp || (socketIp.startsWith("127.0.0.1") ? "127.0.0.1 (Perangkat Lokal)" : socketIp || "Tidak Terdeteksi");

  const rawNetworkIp = String(headers["x-network-ip"] || body.network_ip || "").trim();
  const serverNets = getServerNetworkIps();
  const ipJaringan = rawNetworkIp
    ? rawNetworkIp
    : forwardedRaw
    ? `${forwardedRaw} | Server: ${serverNets}`
    : `Gateway: ${socketIp || "127.0.0.1"} | LAN Server: ${serverNets}`;

  const userAgent = String(headers["user-agent"] || "").slice(0, 500);
  const clientDeviceLabel = String(headers["x-device-info"] || body.device_info || "").trim();
  const deviceInfo = clientDeviceLabel || parseDeviceSummary(userAgent);

  return {
    ip_perangkat: ipPerangkat,
    ip_pengguna: ipPengguna,
    ip_jaringan: ipJaringan,
    access_location: await resolveAccessLocationOultra29(req, body),
    user_agent: userAgent,
    device_info: deviceInfo,
  };
};

const recordAccessLog = async (req, payload = {}) => {
  try {
    await ensureAccessLogTable();
    const meta = await extractClientNetworkMetadata(req);
    await prisma.$executeRaw`
      INSERT INTO "access_log" (
        "user_id", "nip", "nama_lengkap", "role_key", "event_type", "severity",
        "is_illegal", "status_code", "endpoint", "method",
        "ip_perangkat", "ip_pengguna", "ip_jaringan", "access_location",
        "user_agent", "device_info", "keterangan", "developer_id"
      ) VALUES (
        ${payload.user_id ? Number(payload.user_id) : null},
        ${payload.nip ? String(payload.nip).slice(0, 64) : null},
        ${payload.nama_lengkap ? String(payload.nama_lengkap).slice(0, 150) : null},
        ${payload.role_key ? String(payload.role_key).slice(0, 50) : null},
        ${payload.event_type || "LOGIN_SUCCESS"},
        ${payload.severity || (payload.is_illegal ? "CRITICAL" : "INFO")},
        ${Boolean(payload.is_illegal)},
        ${Number(payload.status_code || 200)},
        ${payload.endpoint || req?.originalUrl || req?.url || ""},
        ${payload.method || req?.method || "POST"},
        ${payload.ip_perangkat || meta.ip_perangkat},
        ${payload.ip_pengguna || meta.ip_pengguna},
        ${payload.ip_jaringan || meta.ip_jaringan},
        ${payload.access_location || (await resolveAccessLocationOultra29(req, payload)) || meta.access_location},
        ${meta.user_agent},
        ${meta.device_info},
        ${payload.keterangan ? String(payload.keterangan).slice(0, 500) : null},
        ${"Oultra29"}
      )
    `;
  } catch (err) {
    console.warn("[Oultra29] Gagal menyimpan access_log:", err.message);
  }
};

module.exports = {
  ensureAccessLogTable,
  extractClientNetworkMetadata,
  recordAccessLog,
  resolveAccessLocationOultra29,
};

const { PrismaClient } = require("@prisma/client");
const { ensureAccessLogTable } = require("./threatHunterLogger");
const prisma = global.__oultraPrisma || new PrismaClient();
global.__oultraPrisma = prisma;

const getAccessLogs = async (req, res) => {
  try {
    await ensureAccessLogTable();
    const filter = String(req.query?.filter || "ALL").toUpperCase();
    const search = String(req.query?.search || "").trim().toLowerCase();
    const limit = Math.min(Math.max(Number(req.query?.limit || 250), 1), 1000);

    const allRows = await prisma.$queryRawUnsafe(`SELECT * FROM "access_log" ORDER BY "created_at" DESC, "id" DESC LIMIT 1000`);
    const rows = Array.isArray(allRows) ? allRows : [];

    const summary = {
      total: rows.length,
      success: rows.filter((r) => !r.is_illegal && !["LOGIN_FAILED", "MFA_FAILED", "ILLEGAL_ACCESS", "BRUTE_FORCE_BLOCKED"].includes(String(r.event_type || "").toUpperCase())).length,
      illegal: rows.filter((r) => Boolean(r.is_illegal) || ["ILLEGAL_ACCESS", "BRUTE_FORCE_BLOCKED"].includes(String(r.event_type || "").toUpperCase())).length,
      failed: rows.filter((r) => !r.is_illegal && ["LOGIN_FAILED", "MFA_FAILED"].includes(String(r.event_type || "").toUpperCase())).length,
    };

    const filtered = rows.filter((item) => {
      if (filter === "ILLEGAL") {
        if (!(Boolean(item.is_illegal) || ["ILLEGAL_ACCESS", "BRUTE_FORCE_BLOCKED"].includes(String(item.event_type || "").toUpperCase()))) return false;
      } else if (filter === "FAILED") {
        if (Boolean(item.is_illegal) || !["LOGIN_FAILED", "MFA_FAILED"].includes(String(item.event_type || "").toUpperCase())) return false;
      } else if (filter === "SUCCESS") {
        if (Boolean(item.is_illegal) || ["LOGIN_FAILED", "MFA_FAILED", "ILLEGAL_ACCESS", "BRUTE_FORCE_BLOCKED"].includes(String(item.event_type || "").toUpperCase())) return false;
      }

      if (search) {
        const hay = [
          item.nip,
          item.nama_lengkap,
          item.ip_perangkat,
          item.ip_pengguna,
          item.ip_jaringan,
          item.access_location,
          item.device_info,
          item.keterangan,
          item.endpoint,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    }).slice(0, limit);

    return res.json({ success: true, data: filtered, summary });
  } catch (err) {
    console.error("[Oultra29] Gagal mengambil access_log:", err);
    return res.status(500).json({ success: false, message: "Gagal memuat data Log Access." });
  }
};

const clearAccessLogs = async (req, res) => {
  try {
    await ensureAccessLogTable();
    await prisma.$executeRawUnsafe(`DELETE FROM "access_log"`);
    return res.json({ success: true, message: "Seluruh riwayat Log Access berhasil dibersihkan." });
  } catch (err) {
    console.error("[Oultra29] Gagal menghapus access_log:", err);
    return res.status(500).json({ success: false, message: "Gagal membersihkan Log Access." });
  }
};


module.exports.getAccessLogs = getAccessLogs;
module.exports.clearAccessLogs = clearAccessLogs;
module.exports.getLogs = getAccessLogs;
module.exports.listLogs = getAccessLogs;
module.exports.index = getAccessLogs;
module.exports.getAll = getAccessLogs;
module.exports.clearAll = clearAccessLogs;
module.exports.deleteAll = clearAccessLogs;
module.exports.removeAll = clearAccessLogs;
module.exports.destroy = clearAccessLogs;

module.exports.clearOldAccessLogs = clearAccessLogs;

/**
 * Layanan API Konsol Log Akses Oultra Threat Hunter
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */

import api from "../services/api";

export const normalizeAccessLogPayloadOultra29 = (rawData) => {
  const list = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData?.logs)
      ? rawData.logs
      : Array.isArray(rawData)
        ? rawData
        : [];

  const summarySource = rawData?.summary || rawData?.stats || {};
  const total = Number(summarySource.total ?? list.length ?? 0);
  const illegal = Number(
    summarySource.illegal ??
      list.filter(
        (item) =>
          item?.is_illegal ||
          item?.event_type === "ILLEGAL_ACCESS" ||
          item?.event_type === "BRUTE_FORCE_BLOCKED"
      ).length
  );
  const failed = Number(
    summarySource.failed ??
      list.filter(
        (item) => item?.event_type === "LOGIN_FAILED" || item?.event_type === "MFA_FAILED"
      ).length
  );
  const success = Number(
    summarySource.success ?? Math.max(0, total - illegal - failed)
  );

  return {
    logs: list,
    summary: { total, success, illegal, failed },
  };
};

export const fetchAccessLogsOultra29 = async ({ filter = "ALL", search = "" } = {}) => {
  const candidates = ["/access-logs", "/api/access-logs", "/logs/access"];
  let lastError = null;

  for (const endpoint of candidates) {
    try {
      const response = await api.get(endpoint, {
        params: {
          filter: filter && filter !== "ALL" ? filter : undefined,
          search: search && String(search).trim() ? String(search).trim() : undefined,
        },
      });
      return normalizeAccessLogPayloadOultra29(response?.data);
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (status && status !== 404) {
        throw err;
      }
    }
  }

  throw lastError || new Error("[Oultra29] Endpoint log akses tidak ditemukan.");
};
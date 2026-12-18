<!-- [Oultra29] Ringkasan Mode Home Threat Hunter -->
<script setup>
defineProps({
  logs: { type: Array, default: () => [] },
  formatDescription: { type: Function, required: true },
});

const emit = defineEmits(["open-full-logs"]);
</script>

<template>
  <!-- Banner Full-Width Access Log Summary Status -->
  <div
    class="w-full rounded-none bg-[#070c18] border-y border-slate-800 mt-6 py-5 shadow-lg font-mono"
  >
    <div
      class="hc-container flex flex-col md:flex-row md:items-center md:justify-between gap-3"
    >
      <div>
        <div
          class="text-md font-bold text-emerald-300 uppercase tracking-wider"
        >
          Access Log Summary Status
        </div>
        <p class="text-sm text-slate-400 mt-1">
          Summary of sign-in activity, unauthorized access attempts, and
          recent logs. Use the Log Access
          <span class="text-emerald-300 font-bold">menu</span> on the
          navbar for the filter console, search, and full history table.
        </p>
      </div>
      <button
        type="button"
        @click="emit('open-full-logs')"
        class="hc-btn px-4 py-2 text-md font-bold shrink-0 cursor-pointer"
      >
        Open Full Log Access →
      </button>
    </div>
  </div>

  <!-- 4 Grid Card Ringkasan Log Akses -->
  <div
    class="w-full rounded-none bg-[#070c18] border-b border-slate-800 py-6 font-mono"
  >
    <div
      class="hc-container grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      <div class="rounded-none bg-[#030710] border border-slate-800 p-5">
        <div
          class="text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          Total Monitored Logs
        </div>
        <div class="text-2xl font-extrabold text-white mt-2">
          {{ (logs || []).length }}
        </div>
        <div class="text-[11px] text-slate-500 mt-1">
          Cumulative fetched access records
        </div>
      </div>
      <div class="rounded-none bg-[#030710] border border-slate-800 p-5">
        <div
          class="text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          Successful Activities
        </div>
        <div class="text-2xl font-extrabold text-emerald-300 mt-2">
          {{
            (logs || []).filter(
              (r) =>
                !r?.is_illegal &&
                !String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("FAIL") &&
                !String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("ILLEGAL") &&
                !String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("BLOCK"),
            ).length
          }}
        </div>
        <div class="text-[11px] text-slate-500 mt-1">
          Recorded normal access &amp; sessions
        </div>
      </div>
      <div class="rounded-none bg-[#030710] border border-slate-800 p-5">
        <div
          class="text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          Illegal / Failed Access
        </div>
        <div class="text-2xl font-extrabold text-rose-400 mt-2">
          {{
            (logs || []).filter(
              (r) =>
                Boolean(r?.is_illegal) ||
                String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("FAIL") ||
                String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("ILLEGAL") ||
                String(r?.event_type || r?.eventType || "")
                  .toUpperCase()
                  .includes("BLOCK") ||
                String(r?.severity || "").toUpperCase() === "HIGH" ||
                String(r?.severity || "").toUpperCase() === "CRITICAL",
            ).length
          }}
        </div>
        <div class="text-[11px] text-slate-500 mt-1">
          Failed attempts, blocks, or anomalies
        </div>
      </div>
      <div class="rounded-none bg-[#030710] border border-slate-800 p-5">
        <div
          class="text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          Unique IPs / Sources
        </div>
        <div class="text-2xl font-extrabold text-cyan-300 mt-2">
          {{
            new Set(
              (logs || [])
                .map((r) => r?.ip_address || r?.ip || r?.source_ip)
                .filter(Boolean),
            ).size
          }}
        </div>
        <div class="text-[11px] text-slate-500 mt-1">
          Distinct IP addresses detected in logs
        </div>
      </div>
    </div>
  </div>

  <!-- Ringkasan Log Terbaru di Page Home -->
  <div
    class="w-full rounded-none bg-[#070c18] border-b border-slate-800 py-5 pb-10 font-mono"
  >
    <div class="hc-container">
      <div class="flex items-center justify-between gap-3 mb-3">
        <div
          class="text-xs font-bold uppercase tracking-wider text-emerald-300"
        >
          Recent Access Log Summary
        </div>
        <button
          type="button"
          @click="emit('open-full-logs')"
          class="text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
        >
          View All →
        </button>
      </div>
      <div
        class="overflow-x-auto border-y border-slate-800 border-x-0 rounded-none"
      >
        <table
          class="hc-table th-summary-table w-full text-left text-xs border-collapse border-x-0"
        >
          <thead>
            <tr
              class="bg-[#030710] border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-emerald-300"
            >
              <th class="py-2.5 px-4">Time</th>
              <th class="py-2.5 px-4">User</th>
              <th class="py-2.5 px-4">Event</th>
              <th class="py-2.5 px-4">IP / Details</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            <tr
              v-for="(item, idx) in (logs || []).slice(0, 6)"
              :key="item?.id || idx"
              class="hover:bg-slate-900/60"
            >
              <td class="py-2.5 px-4 text-slate-300 whitespace-nowrap">
                {{
                  item?.createdAt ||
                  item?.created_at ||
                  item?.timestamp ||
                  "-"
                }}
              </td>
              <td class="py-2.5 px-4 text-white font-bold">
                {{
                  item?.nama_lengkap || item?.username || item?.nip || "-"
                }}
              </td>
              <td class="py-2.5 px-4 text-emerald-300">
                {{ item?.event_type || item?.eventType || "ACCESS" }}
              </td>
              <td class="py-2.5 px-4 text-slate-300">
                {{
                  item?.ip_address ||
                  item?.ip ||
                  formatDescription(item?.keterangan) ||
                  item?.path ||
                  "-"
                }}
              </td>
            </tr>
            <tr v-if="!logs || logs.length === 0">
              <td colspan="4" class="py-6 px-4 text-center text-slate-400">
                No access log summary available to display.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
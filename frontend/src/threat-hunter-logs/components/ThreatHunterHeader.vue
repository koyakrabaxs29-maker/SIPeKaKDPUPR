<!-- [Oultra29] Header Konsol & Tombol Aksi Threat Hunter -->
<script setup>
defineProps({
  summaryOnly: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  logsCount: { type: Number, default: 0 },
});

const emit = defineEmits(["refresh", "export-csv", "print-log"]);
</script>

<template>
  <div
    class="w-full rounded-none bg-[#070c18] border-b border-slate-800/90 py-6 shadow-xl"
  >
    <div
      class="hc-container flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
    >
      <div>
        <div
          class="hc-plain-tag inline-flex items-center gap-2 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300"
        >
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>{{
            summaryOnly
              ? "SHADOW_HOME // LOG_ACCESS_SUMMARY"
              : "OULTRA THREAT HUNTER • OULTRA|29"
          }}</span>
        </div>
        <h1
          class="text-xl sm:text-2xl font-mono font-extrabold text-white tracking-tight mt-2.5"
        >
          {{
            summaryOnly
              ? "System Access Log Summary"
              : "Access Log &amp; Intrusion Monitoring"
          }}
        </h1>
        <p class="text-xs font-mono text-slate-400 mt-1">
          {{
            summaryOnly
              ? "Concise summary of sign-in activity and unauthorized access attempts."
              : "Audit all successful logins, failed logins, and unauthorized access attempts along with IP &amp; access location tracking."
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 font-mono">
        <button
          v-if="!summaryOnly"
          type="button"
          @click="emit('refresh')"
          :disabled="loading"
          class="hc-btn px-4 py-2.5 text-md font-bold transition disabled:opacity-50 cursor-pointer"
        >
          {{ loading ? "Loading..." : "Refresh Data" }}
        </button>
        <button
          v-if="!summaryOnly"
          type="button"
          @click="emit('export-csv')"
          :disabled="logsCount === 0"
          class="hc-btn hc-btn-active px-4 py-2.5 text-md font-bold transition disabled:opacity-40 cursor-pointer"
        >
          Export CSV
        </button>
        <button
          v-if="!summaryOnly"
          type="button"
          @click="emit('print-log')"
          class="hc-btn px-4 py-2.5 text-md font-bold transition cursor-pointer"
        >
          Print
        </button>
        <router-link
          v-if="summaryOnly"
          to="/log-access"
          class="hc-btn hc-btn-active px-4 py-2.5 text-md font-bold transition inline-block"
        >
          Open Full Log Access
        </router-link>
      </div>
    </div>
  </div>
</template>
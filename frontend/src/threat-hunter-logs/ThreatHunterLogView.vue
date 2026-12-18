<!--
  [Oultra29] Page Ringkasan & Konsol Log Access (Full Dark Hacker Theme - Oultra Threat Hunter)
  Struktur dipecah berdasarkan fungsi ke composable & sub-komponen.
-->
<script setup>
import ThreatHunterNavbar from "./components/ThreatHunterNavbar.vue";
import ThreatHunterNexusBackdrop from "./components/ThreatHunterNexusBackdrop.vue";
import ThreatHunterHeader from "./components/ThreatHunterHeader.vue";
import ThreatHunterSummaryView from "./components/ThreatHunterSummaryView.vue";
import ThreatHunterLogConsole from "./components/ThreatHunterLogConsole.vue";
import { useThreatHunterLogs } from "./composables/useThreatHunterLogs";

const props = defineProps({
  summaryOnly: {
    type: Boolean,
    default: false,
  },
});

const {
  router,
  logs,
  loading,
  activeFilter,
  searchQuery,
  errorMsg,
  accountDropdownOpen,
  accountMenuContainerRef,
  resolveAccessLocation,
  formatWaktu,
  badgeStatus,
  trEn,
  formatDescription,
  downloadLogs,
  printLog,
  fetchLogs,
  openProfileOultra29,
  openSettingsOultra29,
  handleLogoutOultra29,
} = useThreatHunterLogs(props);
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="hacker-console w-full bg-[#020611] text-slate-100 min-h-screen"
  >
    <ThreatHunterNexusBackdrop :active-users-count="new Set((logs || []).map((r) => r?.nip || r?.username || r?.nama_lengkap || r?.ip_address || r?.ip).filter(Boolean)).size" :logs-count="(logs || []).length" />
    <ThreatHunterNavbar class="relative z-10"
      :summary-only="props.summaryOnly"
      :account-dropdown-open="accountDropdownOpen"
      v-model:account-menu-ref="accountMenuContainerRef"
      @navigate-dashboard="router.push('/dashboard')"
      @navigate-logs="router.push('/log-access')"
      @toggle-dropdown="accountDropdownOpen = !accountDropdownOpen"
      @open-profile="openProfileOultra29"
      @open-settings="openSettingsOultra29"
      @logout="handleLogoutOultra29"
    />

    <ThreatHunterHeader
      :summary-only="props.summaryOnly"
      :loading="loading"
      :logs-count="(logs || []).length"
      @refresh="fetchLogs"
      @export-csv="downloadLogs"
      @print-log="printLog"
    />

    <ThreatHunterSummaryView
      v-if="props.summaryOnly"
      :logs="logs"
      :format-description="formatDescription"
      @open-full-logs="router.push('/log-access')"
    />

    <ThreatHunterLogConsole
      v-else
      v-model:active-filter="activeFilter"
      v-model:search-query="searchQuery"
      :logs="logs"
      :loading="loading"
      :error-msg="errorMsg"
      :format-waktu="formatWaktu"
      :badge-status="badgeStatus"
      :tr-en="trEn"
      :format-description="formatDescription"
      :resolve-access-location="resolveAccessLocation"
      @filter-change="fetchLogs"
      @search-change="fetchLogs"
    />
  </section>
</template>

<style scoped>
/* [Oultra29] Warna seleksi teks jelas di konsol Threat Hunter */
.hacker-console ::selection,
.hacker-console :deep(::selection) {
  background-color: rgba(16, 185, 129, 0.38) !important;
  color: #ecfdf5 !important;
}

.hacker-console ::-moz-selection,
.hacker-console :deep(::-moz-selection) {
  background-color: rgba(16, 185, 129, 0.38) !important;
  color: #ecfdf5 !important;
}
.hacker-console {
  background-color: #020611 !important;
  background-image:
    linear-gradient(to right, rgba(16, 185, 129, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(6, 182, 212, 0.045) 1px, transparent 1px) !important;
  background-size: 28px 28px !important;
  color: #e2e8f0 !important;
}

.hacker-console :deep(.hc-container),
.hacker-console .hc-container {
  max-width: 1536px !important;
  width: 94vw !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
  box-sizing: border-box !important;
}

.hacker-console :deep(.hc-table),
.hacker-console .hc-table {
  display: table !important;
  width: 100% !important;
  min-width: 100% !important;
  max-width: 100% !important;
  table-layout: fixed !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box !important;
}

.hacker-console :deep(.hc-plain-tag),
.hacker-console .hc-plain-tag {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  text-decoration: none !important;
}

.hacker-console :deep(.hc-btn),
.hacker-console .hc-btn {
  background: transparent !important;
  background-color: transparent !important;
  color: #cbd5e1 !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  text-decoration: none !important;
  padding-left: 0.75rem !important;
  padding-right: 0.75rem !important;
}

.hacker-console :deep(.hc-btn:hover),
.hacker-console .hc-btn:hover {
  background: transparent !important;
  background-color: transparent !important;
  color: #67e8f9 !important;
  border: none !important;
  text-decoration: none !important;
}

.hacker-console :deep(.hc-btn-active),
.hacker-console .hc-btn-active {
  background: transparent !important;
  background-color: transparent !important;
  color: #34d399 !important;
  border: none !important;
  text-decoration: none !important;
  font-weight: 800 !important;
}

.hacker-console :deep(.hc-btn-active:hover),
.hacker-console .hc-btn-active:hover {
  color: #6ee7b7 !important;
  text-decoration: none !important;
}

.hacker-console :deep(.hc-btn-danger),
.hacker-console .hc-btn-danger {
  background: transparent !important;
  background-color: transparent !important;
  color: #fda4af !important;
  border: none !important;
  text-decoration: none !important;
}

.hacker-console :deep(.hc-btn-danger:hover),
.hacker-console .hc-btn-danger:hover {
  color: #fb7185 !important;
  text-decoration: none !important;
}

.hacker-console :deep(input),
.hacker-console :deep(select),
.hacker-console :deep(textarea) {
  background-color: #030711 !important;
  color: #6ee7b7 !important;
  border-color: rgba(16, 185, 129, 0.35) !important;
}

@media print {
  :global(header),
  :global(nav),
  .no-print {
    display: none !important;
  }

  /* [Oultra29] Warna seleksi teks jelas di konsol Threat Hunter */
.hacker-console ::selection,
.hacker-console :deep(::selection) {
  background-color: rgba(16, 185, 129, 0.38) !important;
  color: #ecfdf5 !important;
}

.hacker-console ::-moz-selection,
.hacker-console :deep(::-moz-selection) {
  background-color: rgba(16, 185, 129, 0.38) !important;
  color: #ecfdf5 !important;
}
.hacker-console {
    background: #ffffff !important;
    color: #0f172a !important;
    min-height: auto !important;
  }

  .hacker-console :deep(*) {
    color: #0f172a !important;
    background: transparent !important;
    border-color: #cbd5e1 !important;
    box-shadow: none !important;
  }
}

/* [Oultra29] Hilangkan garis vertikal pada tabel ringkasan log */
.th-summary-table,
.th-summary-table th,
.th-summary-table td {
  border-left: 0 !important;
  border-right: 0 !important;
}
</style>
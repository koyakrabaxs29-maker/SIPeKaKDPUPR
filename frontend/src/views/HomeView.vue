<script setup>
/**
 * Dashboard Beranda - SIPeKaK DPUPR Kabupaten Karimun
 * Tema Segar Sumber Daya Air (Full-Bleed Banner & Tabel, Zero Navy Blue)
 * Developer ID / Signature: Oultra29
 */
import DashboardHeroBanner from "../components/home/DashboardHeroBanner.vue";
import DashboardRecentActivitiesTable from "../components/home/DashboardRecentActivitiesTable.vue";
import { useDashboardHome } from "../composables/useDashboardHome";

const {
  summary,
  recentActivities,
  loading,
  selectedIds,
  isBulkDeleting,
  activeActionRowId,
  isAllSelected,
  isIndeterminate,
  toggleSelectAll,
  toggleActionMenu,
  closeActionMenu,
  handleEdit,
  handleDelete,
  handleBulkDelete,
} = useDashboardHome();
</script>

<template>
  <div data-developer-id="Oultra29" class="w-full pb-12">
    <DashboardHeroBanner :loading="loading" :summary="summary" />

    
    <!-- Oultra29: Space pembatas tipis gradasi hijau tosca lembut antara banner & tabel rekap -->
    <div
      data-oultra29-soft-divider="true"
      aria-hidden="true"
      class="sda-full-bleed h-3 sm:h-3.5 bg-gradient-to-r from-teal-500/15 via-cyan-400/15 to-emerald-400/15 border-y border-teal-500/15"
    ></div>

    <DashboardRecentActivitiesTable
      :loading="loading"
      :recentActivities="recentActivities"
      v-model:selectedIds="selectedIds"
      :isAllSelected="isAllSelected"
      :isIndeterminate="isIndeterminate"
      :isBulkDeleting="isBulkDeleting"
      :activeActionRowId="activeActionRowId"
      @toggle-select-all="toggleSelectAll"
      @bulk-delete="handleBulkDelete"
      @toggle-action-menu="toggleActionMenu"
      @close-action-menu="closeActionMenu"
      @edit="handleEdit"
      @delete="handleDelete"
    />
  </div>
</template>
<style scoped>
/* Oultra29: Paksa kontras teks & ikon grid card di atas latar putih */
:deep(.grid) h1,
:deep(.grid) h2,
:deep(.grid) h3,
:deep(.grid) h4,
:deep([class*="grid"]) h1,
:deep([class*="grid"]) h2,
:deep([class*="grid"]) h3,
:deep([class*="grid"]) h4 {
  color: #0f172a;
}

:deep(.grid) p,
:deep(.grid) span,
:deep(.grid) div,
:deep([class*="grid"]) p,
:deep([class*="grid"]) span {
  color: #1e293b;
}

:deep(.grid) svg,
:deep(.grid) i,
:deep([class*="grid"]) svg,
:deep([class*="grid"]) i {
  color: #1e293b;
  stroke: #1e293b;
}
</style>



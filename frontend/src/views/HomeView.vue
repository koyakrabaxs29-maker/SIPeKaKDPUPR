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
  <div data-developer-id="Oultra29" class="w-full space-y-6 pb-12">
    <DashboardHeroBanner :loading="loading" :summary="summary" />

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
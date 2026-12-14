/**
 * Composable State & Operasi Dashboard Beranda
 * SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";
import { extractApiArray, computeDashboardData } from "../utils/dashboardHelper";

export function useDashboardHome() {
  const router = useRouter();

  const summary = ref({
    totalKegiatan: 0,
    totalAnggaran: 0,
    progresFisikAvg: 0,
    progresKeuanganAvg: 0,
  });

  const recentActivities = ref([]);
  const loading = ref(true);

  const selectedIds = ref([]);
  const isBulkDeleting = ref(false);
  const activeActionRowId = ref(null);

  const fetchDashboardData = async () => {
    loading.value = true;
    selectedIds.value = [];
    activeActionRowId.value = null;
    try {
      const [resKegiatan, resPembayaran] = await Promise.allSettled([
        api.get("/kegiatan"),
        api.get("/pembayaran"),
      ]);

      const rawKegiatan = extractApiArray(resKegiatan);
      const dataPembayaran = extractApiArray(resPembayaran);

      const computedResult = computeDashboardData(
        rawKegiatan,
        dataPembayaran,
      );
      summary.value = computedResult.summary;
      recentActivities.value = computedResult.recentActivities;
    } catch (err) {
      console.error("[Oultra29] Gagal mengintegrasikan data Dashboard:", err);
    } finally {
      loading.value = false;
    }
  };

  const isAllSelected = computed(() => {
    return (
      recentActivities.value.length > 0 &&
      selectedIds.value.length === recentActivities.value.length
    );
  });

  const isIndeterminate = computed(() => {
    return (
      selectedIds.value.length > 0 &&
      selectedIds.value.length < recentActivities.value.length
    );
  });

  const toggleSelectAll = (event) => {
    if (event.target.checked) {
      selectedIds.value = recentActivities.value.map((item) => item.id);
    } else {
      selectedIds.value = [];
    }
  };

  const toggleActionMenu = (id) => {
    activeActionRowId.value = activeActionRowId.value === id ? null : id;
  };

  const closeActionMenu = () => {
    activeActionRowId.value = null;
  };

  const handleKeydown = (e) => {
    if (e.key === "Escape") closeActionMenu();
  };

  const handleEdit = (id) => {
    closeActionMenu();
    router.push(`/kegiatan/edit/${id}`);
  };

  const handleDelete = async (item) => {
    closeActionMenu();
    const label =
      item.pekerjaan && item.pekerjaan !== "-" ? item.pekerjaan : item.kegiatan;
    if (
      !confirm(`Apakah Anda yakin ingin menghapus paket kegiatan "${label}"?`)
    ) {
      return;
    }

    try {
      await api.delete(`/kegiatan/${item.id}`);
      await fetchDashboardData();
    } catch (err) {
      alert(
        "Gagal menghapus kegiatan: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.value.length === 0) return;
    if (
      !confirm(
        `Hapus ${selectedIds.value.length} paket kegiatan yang dipilih secara permanen?`,
      )
    ) {
      return;
    }

    isBulkDeleting.value = true;
    try {
      await api.post("/kegiatan/bulk-delete", { ids: selectedIds.value });
      selectedIds.value = [];
      await fetchDashboardData();
    } catch (err) {
      alert(
        "Gagal menghapus daftar kegiatan terpilih: " +
          (err.response?.data?.message || err.message),
      );
    } finally {
      isBulkDeleting.value = false;
    }
  };

  onMounted(() => {
    fetchDashboardData();
    window.addEventListener("click", closeActionMenu);
    window.addEventListener("keydown", handleKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("click", closeActionMenu);
    window.removeEventListener("keydown", handleKeydown);
  });

  return {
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
  };
}
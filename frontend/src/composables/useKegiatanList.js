/**
 * Composable State & Operasi Rekapitulasi Daftar Kegiatan SDA
 * SIPeKaK Bidang SDA - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "../services/api";
import { detectKategoriPaket } from "../utils/kegiatanListHelper";

export function useKegiatanList(options = {}) {
  const route = useRoute();
  const router = useRouter();

  const kegiatanList = ref([]);
  const loading = ref(true);
  const selectedIds = ref([]);
  const isBulkDeleting = ref(false);
  const activeActionRowId = ref(null);

  const resolveTahun = () => {
    const rawOpt = typeof options?.tahun === "object" && options?.tahun && "value" in options.tahun
      ? options.tahun.value
      : options?.tahun;
    const candidate = String(rawOpt || route.query?.tahun || route.query?.tahun_anggaran || "").trim();
    return /^\d{4}$/.test(candidate) ? candidate : "";
  };

  const fetchKegiatan = async () => {
    loading.value = true;
    selectedIds.value = [];
    activeActionRowId.value = null;
    try {
      let kategori = "perencanaan";
      if (route.path.includes("/pengawasan")) kategori = "pengawasan";
      if (route.path.includes("/konstruksi")) kategori = "konstruksi";

      const tahun = resolveTahun();
      const query = new URLSearchParams({ kategori });
      if (tahun) query.set("tahun", tahun);

      const res = await api.get(
        `/kegiatan?${query.toString()}`,
      );
      const payload = res.data?.data ?? res.data;
      const list = Array.isArray(payload) ? payload : [];
      kegiatanList.value = list.filter((item) => detectKategoriPaket(item) === kategori);
      // Developer ID: Oultra29
    } catch (err) {
      console.error("[Oultra29] Gagal mengambil daftar kegiatan:", err);
      kegiatanList.value = [];
    } finally {
      loading.value = false;
    }
  };

  const isAllSelected = computed(() => {
    return (
      kegiatanList.value.length > 0 &&
      selectedIds.value.length === kegiatanList.value.length
    );
  });

  const isIndeterminate = computed(() => {
    return (
      selectedIds.value.length > 0 &&
      selectedIds.value.length < kegiatanList.value.length
    );
  });

  const toggleSelectAll = (event) => {
    if (event.target.checked) {
      selectedIds.value = kegiatanList.value.map((item) => item.id);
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

  const handleDelete = async (id, nama) => {
    closeActionMenu();
    if (confirm(`Apakah Anda yakin ingin menghapus paket kegiatan "${nama}"?`)) {
      try {
        await api.delete(`/kegiatan/${id}`);
        fetchKegiatan();
      } catch (err) {
        alert(
          "Gagal menghapus kegiatan: " +
            (err.response?.data?.message || err.message),
        );
      }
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
      await fetchKegiatan();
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
    fetchKegiatan();
    window.addEventListener("click", closeActionMenu);
    window.addEventListener("keydown", handleKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("click", closeActionMenu);
    window.removeEventListener("keydown", handleKeydown);
  });

  watch(() => [route.path, route.query?.tahun, options?.tahun?.value], fetchKegiatan);

  return {
    kegiatanList,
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
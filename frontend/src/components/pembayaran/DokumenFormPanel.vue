<script setup>
import { formatDecimalId } from "../../utils/formatAngkaId"; // Developer ID: Oultra29
/**
 * Komponen Panel Kontrol & Pratinjau Dokumen (Paper Size 8.5" x 13" Portrait)
 * Full-Bleed Table & Banner 10 Dokumen dengan Palet Segar Sumber Daya Air (Zero Navy Blue)
 * SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { computed, ref, watch, markRaw, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import api from "../../services/api";
import { angkaKeTerbilang } from "../../composables/usePembayaranStore";
import TemplateBakp from "./TemplateBakp.vue";
import TemplateBapp from "./TemplateBapp.vue";
import TemplateBaphp from "./TemplateBaphp.vue";
import TemplateBast from "./TemplateBast.vue";
import TemplateKeterlambatan from "./TemplateKeterlambatan.vue";
import TemplatePemotongan from "./TemplatePemotongan.vue";
import TemplateBap from "./TemplateBap.vue";
import TemplateBend4 from "./TemplateBend4.vue";
import TemplatePajak from "./TemplatePajak.vue";
import TemplateKwitansi from "./TemplateKwitansi.vue";
import TemplateChecklist from "./TemplateChecklist.vue";
import TemplateNotaDinas from "./TemplateNotaDinas.vue";
import DokumenUnifiedBanner from "./DokumenUnifiedBanner.vue";

const props = defineProps({
  dokumenList: {
    type: Array,
    default: () => [],
  },
  activeDocId: {
    type: [String, Number],
    default: "",
  },
  activeDoc: {
    type: Object,
    required: true,
    default: () => ({
      id: "bakp",
      kode: "BAKP",
      title: "Berita Acara Kemajuan Pekerjaan",
      description: "Berita Acara Pemeriksaan Kemajuan Pekerjaan",
    }),
  },
  docData: {
    type: Object,
    default: () => ({}),
  },
  formData: {
    type: Object,
    required: true,
    default: () => ({}),
  },
  daftarPembayaran: {
    type: Array,
    default: () => [],
  },
  formatRupiah: {
    type: Function,
    default: (val) => "Rp " + formatDecimalId(val ?? 0), // Oultra29
  },
  formatDateLong: {
    type: Function,
    default: (val) => val || "-",
  },
});

const emit = defineEmits(["refresh", "update:activeDocId"]);
const router = useRouter();

const templateWrapperRef = ref(null);
const previewZoom = ref(1);
const isOverHeight = ref(false);
const downloading = ref(false);

const selectedIds = ref([]);
const isBulkDeleting = ref(false);
const activeActionRowId = ref(null);
const selectedPreviewId = ref(null);
const activePreviewRecord = ref(null);

const cekTinggiKertas = () => {
  const el = templateWrapperRef.value;
  if (!el) return;
  isOverHeight.value = el.scrollHeight > el.clientHeight + 2;
};

watch([() => props.activeDoc, () => activePreviewRecord.value], () => {
  setTimeout(cekTinggiKertas, 80);
});
const searchQuery = ref("");

const parseJsonSafe = (val) => {
  if (!val) return {};
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return {};
  }
};

// Bongkar dan satukan seluruh data dari pembayaran, detail_data, dokumen_data, kegiatan & SIPD DPA
const unpackPembayaranRecord = (item) => {
  if (!item || typeof item !== "object") return {};

  const detail = parseJsonSafe(item.detail_data);
  const dokumen = parseJsonSafe(item.dokumen_data);
  const keg =
    item.kegiatan && typeof item.kegiatan === "object" ? item.kegiatan : {};
  const kegExtra = parseJsonSafe(keg.extra_data);
  const dpa =
    {};

  const gabungan = {
    ...dpa,
    ...kegExtra,
    ...keg,
    ...dokumen,
    ...detail,
    ...item,
  };

  gabungan.nama_pekerjaan =
    gabungan.nama_pekerjaan ||
    gabungan.pekerjaan ||
    keg.nama_pekerjaan ||
    keg.pekerjaan ||
    "";
  gabungan.pekerjaan = gabungan.nama_pekerjaan;

  gabungan.judul_kegiatan =
    gabungan.judul_kegiatan ||
    gabungan.nama_kegiatan_dpa ||
    keg.nama_kegiatan ||
    "";
  gabungan.kegiatan = gabungan.judul_kegiatan;
  gabungan.nama_kegiatan = gabungan.judul_kegiatan;

  gabungan.sub_kegiatan =
    gabungan.sub_kegiatan ||
    (gabungan.kode_sub_kegiatan && gabungan.nama_sub_kegiatan
      ? `${gabungan.kode_sub_kegiatan} - ${gabungan.nama_sub_kegiatan}`
      : gabungan.nama_sub_kegiatan || "");

  gabungan.lokasi_pekerjaan =
    gabungan.lokasi_pekerjaan || gabungan.lokasi || keg.lokasi || "";
  gabungan.lokasi = gabungan.lokasi_pekerjaan;

  gabungan.nomor_spk =
    gabungan.nomor_spk || gabungan.nomor_kontrak || keg.nomor_kontrak || "";
  gabungan.nomor_kontrak = gabungan.nomor_spk;

  gabungan.tanggal_spk =
    gabungan.tanggal_spk ||
    gabungan.tanggal_kontrak ||
    keg.tanggal_kontrak ||
    "";
  gabungan.tanggal_kontrak = gabungan.tanggal_spk;

  gabungan.nama_perusahaan =
    gabungan.nama_perusahaan ||
    gabungan.penyedia_jasa ||
    keg.nama_perusahaan ||
    "";
  gabungan.penyedia_jasa = gabungan.nama_perusahaan;

  gabungan.nama_direktur =
    gabungan.nama_direktur || gabungan.direktur_perusahaan || "";
  gabungan.direktur_perusahaan = gabungan.nama_direktur;

  gabungan.nilai_kontrak =
    Number(
      gabungan.nilai_kontrak ??
        gabungan.harga_borongan ??
        keg.nilai_kontrak ??
        0
    ) || 0;
  gabungan.harga_borongan = gabungan.nilai_kontrak;

  gabungan.jumlah_pembayaran =
    Number(
      gabungan.jumlah_pembayaran ??
        gabungan.nilai_pembayaran ??
        gabungan.nilai_kontrak ??
        0
    ) || 0;

  gabungan.nama_ppk = gabungan.nama_ppk || gabungan.ppk_nama || "";
  gabungan.ppk_nama = gabungan.nama_ppk;
  gabungan.nip_ppk = gabungan.nip_ppk || gabungan.ppk_nip || "";
  gabungan.ppk_nip = gabungan.nip_ppk;

  gabungan.nama_pptk = gabungan.nama_pptk || gabungan.pptk_nama || "";
  gabungan.pptk_nama = gabungan.nama_pptk;
  gabungan.nip_pptk = gabungan.nip_pptk || gabungan.pptk_nip || "";
  gabungan.pptk_nip = gabungan.nip_pptk;

  gabungan.nama_pa_kpa = gabungan.nama_pa_kpa || gabungan.pa_kpa_nama || gabungan.nama_kpa || "";
  gabungan.nip_pa_kpa = gabungan.nip_pa_kpa || gabungan.pa_kpa_nip || gabungan.nip_kpa || "";

  gabungan.nama_bendahara = gabungan.nama_bendahara || gabungan.bendahara_nama || "";
  gabungan.nip_bendahara = gabungan.nip_bendahara || gabungan.bendahara_nip || "";

  gabungan.nama_ppk_keuangan = gabungan.nama_ppk_keuangan || gabungan.ppk_keuangan_nama || "";
  gabungan.nip_ppk_keuangan = gabungan.nip_ppk_keuangan || gabungan.ppk_keuangan_nip || "";

  gabungan.kode_bidang = gabungan.kode_bidang || "1 . 03 . 02";
  gabungan.kode_rekening = gabungan.kode_rekening || gabungan.no_rekening_pekerjaan_1 || "";
  gabungan.nomor_dppa = gabungan.nomor_dppa || gabungan.nomor_dpa || "";
  gabungan.nomor_dpa = gabungan.nomor_dppa;

  gabungan.terbilang_kontrak =
    gabungan.terbilang_kontrak ||
    (gabungan.nilai_kontrak > 0 ? angkaKeTerbilang(gabungan.nilai_kontrak) : "");
  gabungan.terbilang_pembayaran =
    gabungan.terbilang_pembayaran ||
    (gabungan.jumlah_pembayaran > 0 ? angkaKeTerbilang(gabungan.jumlah_pembayaran) : "");

  return gabungan;
};

const getNamaPekerjaan = (item) => {
  if (!item) return "-";
  const unpacked = unpackPembayaranRecord(item);
  return (
    unpacked.nama_pekerjaan ||
    unpacked.pekerjaan ||
    unpacked.judul_kegiatan ||
    "Paket Pekerjaan Tanpa Judul"
  );
};

const pilihUntukPreview = (item) => {
  closeActionMenu();
  if (!item) {
    selectedPreviewId.value = null;
    activePreviewRecord.value = null;
    return;
  }
  selectedPreviewId.value = item.id;
  activePreviewRecord.value = unpackPembayaranRecord(item);
};

const filteredPembayaran = computed(() => {
  const list = Array.isArray(props.daftarPembayaran)
    ? props.daftarPembayaran
    : [];
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;

  return list.filter((item) => {
    const nama = getNamaPekerjaan(item).toLowerCase();
    const penyedia = String(
      item.nama_perusahaan || item.penyedia_jasa || ""
    ).toLowerCase();
    const spk = String(
      item.nomor_spk || item.nomor_kontrak || ""
    ).toLowerCase();
    return nama.includes(q) || penyedia.includes(q) || spk.includes(q);
  });
});

watch(
  () => props.daftarPembayaran,
  (list) => {
    const safeList = Array.isArray(list) ? list : [];
    const validIds = new Set(safeList.map((item) => item.id));
    selectedIds.value = selectedIds.value.filter((id) => validIds.has(id));

    if (safeList.length > 0) {
      const currentSelected = selectedPreviewId.value
        ? safeList.find((item) => item.id === selectedPreviewId.value)
        : null;
      pilihUntukPreview(currentSelected || safeList[0]);
    } else {
      selectedPreviewId.value = null;
      activePreviewRecord.value = null;
    }
  },
  { immediate: true }
);

const isAllSelected = computed(() => {
  return (
    filteredPembayaran.value.length > 0 &&
    filteredPembayaran.value.every((item) => selectedIds.value.includes(item.id))
  );
});

const isIndeterminate = computed(() => {
  const selectedInView = filteredPembayaran.value.filter((item) =>
    selectedIds.value.includes(item.id)
  ).length;
  return selectedInView > 0 && selectedInView < filteredPembayaran.value.length;
});

const toggleSelectAll = (event) => {
  if (event.target.checked) {
    const ids = new Set([
      ...selectedIds.value,
      ...filteredPembayaran.value.map((item) => item.id),
    ]);
    selectedIds.value = Array.from(ids);
  } else {
    const visibleIds = new Set(filteredPembayaran.value.map((item) => item.id));
    selectedIds.value = selectedIds.value.filter((id) => !visibleIds.has(id));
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

onMounted(() => {
  window.addEventListener("click", closeActionMenu);
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("click", closeActionMenu);
  window.removeEventListener("keydown", handleKeydown);
});

const handleEditPembayaran = (item) => {
  closeActionMenu();
  router.push({
    path: "/pembayaran/input",
    query: {
      id: item.id,
      ...(item.kegiatan_id ? { kegiatan_id: item.kegiatan_id } : {}),
    },
  });
};

const handleDeletePembayaran = async (item) => {
  closeActionMenu();
  const label = getNamaPekerjaan(item);
  if (!confirm(`Hapus data pembayaran untuk pekerjaan "${label}"?`)) return;

  try {
    await api.delete(`/pembayaran/${item.id}`);
    emit("refresh");
  } catch (err) {
    alert(
      "Gagal menghapus data pembayaran: " +
        (err.response?.data?.message || err.message)
    );
  }
};

const handleBulkDeletePembayaran = async () => {
  if (selectedIds.value.length === 0) return;
  if (
    !confirm(
      `Hapus ${selectedIds.value.length} data pembayaran yang dipilih secara permanen?`
    )
  ) {
    return;
  }

  isBulkDeleting.value = true;
  try {
    await Promise.all(
      selectedIds.value.map((id) => api.delete(`/pembayaran/${id}`))
    );
    selectedIds.value = [];
    emit("refresh");
  } catch (err) {
    alert(
      "Gagal menghapus daftar pembayaran terpilih: " +
        (err.response?.data?.message || err.message)
    );
  } finally {
    isBulkDeleting.value = false;
  }
};

const mergedDocData = computed(() => ({
  ...(props.formData || {}),
  ...(props.docData || {}),
  ...(activePreviewRecord.value || {}),
}));

const aktifTemplateKomponen = computed(() => {
  const docId = String(props.activeDoc?.id || "")
    .toLowerCase()
    .trim();
  const docKode = String(props.activeDoc?.kode || props.activeDoc?.name || "")
    .toLowerCase()
    .trim();

  if (docId === "bapp" || docKode.includes("bapp")) {
    return markRaw(TemplateBapp);
  }
  if (docId === "baphp" || docKode.includes("baphp")) {
    return markRaw(TemplateBaphp);
  }
  if (docId === "bakp" || docKode.includes("bakp")) {
    return markRaw(TemplateBakp);
  }
  if (docId === "bast" || docId === "bast1" || docKode.includes("bast")) {
    return markRaw(TemplateBast);
  }
  if (docId === "ba_keterlambatan" || docKode.includes("terlambat") || docKode === "ba-tl") {
    return markRaw(TemplateKeterlambatan);
  }
  if (
    docId === "ba_potong_vol" ||
    docId === "pemotongan" ||
    docKode.includes("potong") ||
    docKode === "bapv"
  ) {
    return markRaw(TemplatePemotongan);
  }
  if (docId === "bap" || docKode === "03 • bap" || docKode === "bap") {
    return markRaw(TemplateBap);
  }
  if (docId === "bend4_bt" || docKode.includes("bend4")) {
    return markRaw(TemplateBend4);
  }
  if (docId === "pajak_bt" || docId === "pajak" || docKode.includes("pajak")) {
    return markRaw(TemplatePajak);
  }
  if (
    docId === "kwitansi_bt" ||
    docId === "kwitansi" ||
    docKode.includes("kwitansi")
  ) {
    return markRaw(TemplateKwitansi);
  }
  if (docId === "checklist" || docKode.includes("check")) {
    return markRaw(TemplateChecklist);
  }
  if (docId === "nota_dinas" || docKode.includes("nota")) {
    return markRaw(TemplateNotaDinas);
  }
  return null;
});

const handleUnduh = async () => {
  if (!templateWrapperRef.value) return;
  downloading.value = true;
  try {
    const judulDok =
      props.activeDoc?.title || props.activeDoc?.name || "Dokumen-Pembayaran";
    const kontenHtml = templateWrapperRef.value.innerHTML;
    const styleTags = Array.from(
      document.querySelectorAll('style, link[rel="stylesheet"]')
    )
      .map((el) => el.outerHTML)
      .join("\n");

    const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${judulDok} - SIPeKaK DPUPR Karimun</title>
  ${styleTags}
  <style>
    @page { size: 8.5in 13in portrait; margin: 15mm 18mm; }
    body { background: #ffffff; color: #000000; margin: 0; padding: 15mm 18mm; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body data-developer-id="Oultra29">
  ${kontenHtml}
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${judulDok.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}-8.5x13.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } finally {
    downloading.value = false;
  }
};

const handlePrint = () => {
  console.log(
    '[Oultra29] Mencetak dokumen 8.5" x 13" Portrait:',
    props.activeDoc?.title || props.activeDoc?.name
  );
  window.print();
};
</script>

<template>
  <div class="w-full space-y-6" data-developer-id="Oultra29">
    <!-- Tabel Daftar Pekerjaan Full-Bleed Kiri ke Kanan -->
    <section
      v-if="daftarPembayaran.length > 0"
      class="sda-full-bleed print:hidden bg-white/95 backdrop-blur-xl border-y border-cyan-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)]"
    >
      <!-- Header Tabel Sejajar Grid Dalam (.sda-inner) -->
      <div
        class="bg-gradient-to-r from-teal-50/95 via-cyan-50/95 to-sky-50/95 border-b border-cyan-200/80"
      >
        <div
          class="sda-inner py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
        >
          <div class="flex items-start gap-3">
            <div
              class="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5"
            >
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.1"
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="text-xs font-extrabold uppercase tracking-wider text-teal-900"
                >
                  Daftar Pekerjaan &amp; Administrasi Pembayaran
                </span>
                <span
                  class="px-2.5 py-0.5 rounded-full bg-cyan-600/10 border border-cyan-500/30 text-[10px] font-extrabold text-cyan-800"
                >
                  {{ filteredPembayaran.length }} dari
                  {{ daftarPembayaran.length }} Paket
                </span>
              </div>
              <p class="text-[11px] text-teal-700/80 mt-0.5">
                Klik nama pekerjaan untuk Pratinjau Dokumen, Edit, atau Hapus.
                Baris aktif otomatis tampil pada lembar kertas di bawah.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Kotak Pencarian Cepat -->
            <div class="relative w-full sm:w-64">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari pekerjaan / CV / SPK..."
                class="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-cyan-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 text-xs text-teal-950 placeholder-teal-600/50 focus:outline-none transition shadow-xs"
              />
              <svg
                class="w-3.5 h-3.5 text-teal-600/60 absolute left-2.5 top-2.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.2"
                  d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"
                />
              </svg>
            </div>

            <template v-if="selectedIds.length > 0">
              <button
                type="button"
                @click="selectedIds = []"
                class="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition cursor-pointer"
              >
                Batal ({{ selectedIds.length }})
              </button>
              <button
                type="button"
                :disabled="isBulkDeleting"
                @click="handleBulkDeletePembayaran"
                class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                {{
                  isBulkDeleting
                    ? "Menghapus..."
                    : `Hapus Terpilih (${selectedIds.length})`
                }}
              </button>
            </template>
          </div>
        </div>
      </div>

      <!-- Konten Tabel Sejajar Grid Dalam (.sda-inner) -->
      <div class="sda-inner py-2">
        <div class="overflow-x-auto max-h-80 rounded-xl">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr
                class="border-b-2 border-cyan-200/80 text-[10.5px] font-extrabold text-teal-900 uppercase tracking-wider bg-cyan-50/50"
              >
                <th class="px-3 py-3 text-center w-11">
                  <input
                    type="checkbox"
                    :checked="isAllSelected"
                    :indeterminate="isIndeterminate"
                    @change="toggleSelectAll"
                    title="Pilih Semua"
                    class="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                  />
                </th>
                <th class="px-3 py-3 text-center w-12">No</th>
                <th class="px-4 py-3">Nama Pekerjaan &amp; Referensi Kontrak</th>
                <th class="px-4 py-3 w-[24%]">Penyedia Jasa</th>
                <th class="px-4 py-3 text-right w-[18%] whitespace-nowrap">
                  Nilai Pembayaran
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-cyan-100 text-xs">
              <tr
                v-for="(item, idx) in filteredPembayaran"
                :key="item.id || idx"
                :class="[
                  selectedIds.includes(item.id)
                    ? 'bg-rose-50/80'
                    : selectedPreviewId === item.id
                      ? 'bg-gradient-to-r from-teal-50 via-cyan-50/80 to-amber-50/40'
                      : 'hover:bg-cyan-50/40',
                  'transition-colors',
                ]"
              >
                <td class="px-3 py-3.5 text-center" @click.stop>
                  <input
                    type="checkbox"
                    :value="item.id"
                    v-model="selectedIds"
                    class="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                  />
                </td>
                <td class="px-3 py-3.5 text-center">
                  <span
                    :class="
                      selectedPreviewId === item.id
                        ? 'bg-gradient-to-br from-teal-600 to-cyan-600 text-white font-extrabold shadow-xs'
                        : 'bg-teal-50 text-teal-800 border border-teal-200/70 font-bold'
                    "
                    class="inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px]"
                  >
                    {{ idx + 1 }}
                  </span>
                </td>
                <td class="px-4 py-3.5" @click.stop>
                  <div class="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      @click="toggleActionMenu(item.id)"
                      class="group/pkg text-left font-bold text-teal-950 hover:text-cyan-700 transition cursor-pointer focus:outline-none leading-snug"
                    >
                      <span
                        class="underline decoration-dotted decoration-teal-400 group-hover/pkg:decoration-cyan-600 underline-offset-4"
                      >
                        {{ getNamaPekerjaan(item) }}
                      </span>
                    </button>

                    <span
                      v-if="selectedPreviewId === item.id"
                      class="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[9.5px] font-extrabold uppercase tracking-wider shadow-xs"
                    >
                      Aktif Pratinjau
                    </span>
                  </div>

                  <!-- Sub-info Berwarna Segar -->
                  <div
                    class="mt-1.5 flex flex-wrap items-center gap-2 text-[10px]"
                  >
                    <span
                      v-if="item.nomor_spk || item.nomor_kontrak"
                      class="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-800 font-mono font-semibold"
                    >
                      SPK: {{ item.nomor_spk || item.nomor_kontrak }}
                    </span>
                    <span
                      class="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold"
                    >
                      Progres {{ item.persentase ?? 100 }}%
                    </span>
                  </div>

                  <!-- Menu Aksi Inline -->
                  <div
                    v-if="activeActionRowId === item.id"
                    class="mt-2 inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-cyan-200 shadow-lg z-30"
                  >
                    <button
                      type="button"
                      @click="pilihUntukPreview(item)"
                      class="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 text-[11px] font-bold transition cursor-pointer"
                    >
                      Pratinjau
                    </button>
                    <button
                      type="button"
                      @click="handleEditPembayaran(item)"
                      class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      @click="handleDeletePembayaran(item)"
                      class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition cursor-pointer"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      @click="closeActionMenu"
                      class="px-2 py-1 rounded-lg text-teal-600 hover:bg-teal-50 text-[11px] font-bold transition cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                </td>
                <td class="px-4 py-3.5">
                  <span
                    class="inline-flex items-center px-2.5 py-1 rounded-lg bg-teal-50/90 border border-teal-200/80 text-teal-800 font-semibold text-[11px]"
                  >
                    {{ item.nama_perusahaan || item.penyedia_jasa || "-" }}
                  </span>
                </td>
                <td
                  class="px-4 py-3.5 text-right font-mono font-extrabold text-amber-700 whitespace-nowrap"
                >
                  {{ formatRupiah(item.jumlah_pembayaran || item.nilai_kontrak) }}
                </td>
              </tr>

              <tr v-if="filteredPembayaran.length === 0">
                <td colspan="6" class="px-4 py-6 text-center text-teal-700/70">
                  Tidak ada pekerjaan yang cocok dengan kata kunci "{{
                    searchQuery
                  }}".
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Banner 10 Grid Card + Header Preview Full-Bleed Kiri ke Kanan -->
    <DokumenUnifiedBanner
      :dokumenList="dokumenList"
      :activeDocId="activeDocId || activeDoc?.id"
      @update:activeDocId="emit('update:activeDocId', $event)"
    >
      <template #preview>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-2.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-200/40 text-[10px] font-extrabold text-amber-200 uppercase tracking-wider"
            >
              PREVIEW DOKUMEN
              {{ activeDoc?.kode ? `• ${activeDoc.kode}` : "" }}
            </span>
          </div>
          <h3
            class="text-base sm:text-lg font-extrabold text-white mt-1 leading-snug"
          >
            {{ activeDoc?.title || activeDoc?.name }}
          </h3>
          <p class="text-xs text-cyan-50/90">
            {{
              activeDoc?.description ||
              "Format dokumen resmi DPUPR Kabupaten Karimun"
            }}
          </p>
        </div>

        <div class="flex items-center gap-2.5 shrink-0">
          <!-- Tombol Unduh -->
          <button
            type="button"
            :disabled="downloading"
            @click="handleUnduh"
            class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/35 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 active:scale-[0.98]"
          >
            <svg
              class="w-3.5 h-3.5 text-cyan-100"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>{{ downloading ? "Mengunduh..." : "Unduh" }}</span>
          </button>

          <!-- Tombol Print -->
          <button
            type="button"
            @click="handlePrint"
            class="px-4 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-teal-950 text-xs font-extrabold border border-amber-100 shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <svg
              class="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.2"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            <span>Print</span>
          </button>
        </div>
      </template>
    </DokumenUnifiedBanner>

    <!-- Meja Pratinjau Lembar Kertas 8.5" x 13" Portrait (Full-Bleed Background) -->
    <div
      class="sda-full-bleed overflow-x-auto bg-slate-300/85 py-8 px-4 border-t border-slate-300 shadow-inner print:p-0 print:m-0 print:border-0 print:bg-transparent print:shadow-none print:overflow-visible"
    >
      <div
        ref="templateWrapperRef"
        data-developer-id="Oultra29"
        class="lembar-kertas-85x13 mx-auto bg-white text-black border border-slate-400 shadow-[0_20px_50px_rgba(15,23,42,0.24)] print:border-0 print:shadow-none"
      >
        <!-- Garis Panduan Margin Area Cetak (Hanya Tampil di Layar) -->
        <div class="panduan-margin-f4 pointer-events-none print:hidden"></div>

        <!-- Render Template Aktif -->
        <component
          v-if="aktifTemplateKomponen"
          :is="aktifTemplateKomponen"
          :activeDoc="activeDoc"
          :docData="mergedDocData"
          :formData="mergedDocData"
          :daftarPembayaran="daftarPembayaran"
          :formatRupiah="formatRupiah"
          :formatDateLong="formatDateLong"
        />

        <!-- Fallback jika dokumen belum memiliki template -->
        <div
          v-else
          class="min-h-[10.5in] flex flex-col items-center justify-center text-center border-2 border-dashed border-cyan-300 rounded-xl p-10 text-teal-800"
        >
          <span
            class="px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-[11px] font-bold uppercase tracking-wider text-teal-800 mb-3"
          >
            {{ activeDoc?.kode || "DOKUMEN" }}
          </span>
          <h4 class="text-lg font-extrabold text-teal-950 uppercase">
            {{ activeDoc?.title || activeDoc?.name }}
          </h4>
          <p class="text-xs text-teal-700 max-w-md mt-1.5 leading-relaxed">
            Template format cetak 8.5" &times; 13" Portrait untuk dokumen ini
            sedang disiapkan.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.lembar-kertas-85x13 {
  width: 816px;
  min-width: 816px;
  max-width: 816px;
  height: 1248px;
  min-height: 1248px;
  padding: 15mm 18mm;
  box-sizing: border-box;
  position: relative;
  background: #ffffff;
}

.panduan-margin-f4 {
  position: absolute;
  top: 15mm;
  bottom: 15mm;
  left: 18mm;
  right: 18mm;
  border: 1px dashed rgba(14, 116, 144, 0.45);
  z-index: 20;
}

.lembar-kertas-85x13,
.lembar-kertas-85x13 *:not(.panduan-margin-f4) {
  font-family: 'Arial Narrow', Arial, sans-serif !important;
  font-size: 10pt !important;
}

.lembar-kertas-85x13 > *:not(.panduan-margin-f4) {
  max-width: 100% !important;
  width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box;
}

@media print {
  @page {
    size: 8.5in 13in portrait;
    margin: 0 !important;
  }

  html,
  body {
    width: 8.5in !important;
    height: 13in !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* Sembunyikan seluruh elemen UI di luar lembar kertas saat print */
  body * {
    visibility: hidden;
  }

  .lembar-kertas-85x13,
  .lembar-kertas-85x13 * {
    visibility: visible;
  }

  .panduan-margin-f4 {
    display: none !important;
  }

  .lembar-kertas-85x13 {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 8.5in !important;
    min-width: 8.5in !important;
    max-width: 8.5in !important;
    height: 13in !important;
    min-height: 13in !important;
    padding: 15mm 18mm !important;
    margin: 0 !important;
    transform: none !important;
    border: none !important;
    box-shadow: none !important;
  }
}
</style>











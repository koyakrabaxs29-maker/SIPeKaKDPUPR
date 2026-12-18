<!--
  Tabel Rekapitulasi Pekerjaan / Kegiatan Bidang SDA
  SIPeKaK Bidang SDA - DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  getKodeRek,
  getUraianRek,
  getKodeKeg,
  getNamaKeg,
  getKodeSub,
  getNamaSub,
  getJudulPekerjaan,
  getPaguAktifDpa,
  getNilaiKontrak,
  formatRupiahList,
  formatDateShort,
} from "../../utils/kegiatanListHelper";

const PAGE_SIZE = 20; // Developer ID: Oultra29 — Maksimal 20 baris per halaman pada setiap tab

const props = defineProps({
  kegiatanList: { type: Array, required: true },
  loading: { type: Boolean, default: true },
  selectedIds: { type: Array, default: () => [] },
  isAllSelected: { type: Boolean, default: false },
  isIndeterminate: { type: Boolean, default: false },
  isBulkDeleting: { type: Boolean, default: false },
  activeActionRowId: { type: [String, Number, null], default: null },
  kategori: { type: String, default: "" },
});

const emit = defineEmits([
  "update:selectedIds",
  "toggle-select-all",
  "bulk-delete",
  "toggle-action-menu",
  "close-action-menu",
  "edit",
  "delete",
  "open-upload",
]);

const route = useRoute();
const currentPage = ref(1);

const currentKategori = computed(() => {
  const explicit = String(props.kategori || "").toLowerCase();
  if (["perencanaan", "pengawasan", "konstruksi"].includes(explicit)) return explicit;
  if (route.path.includes("/pengawasan")) return "pengawasan";
  if (route.path.includes("/konstruksi")) return "konstruksi";
  return "perencanaan";
});

const penyediaColumnLabel = computed(() => {
  if (currentKategori.value === "perencanaan") return "Konsultan & Kontrak";
  if (currentKategori.value === "pengawasan") return "Pengawas & Kontrak";
  return "Penyedia & Kontrak";
});

const totalItems = computed(() => (Array.isArray(props.kegiatanList) ? props.kegiatanList.length : 0));

const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / PAGE_SIZE)));

const rowStartIndex = computed(() => (currentPage.value - 1) * PAGE_SIZE);

const paginatedKegiatanList = computed(() => {
  const list = Array.isArray(props.kegiatanList) ? props.kegiatanList : [];
  return list.slice(rowStartIndex.value, rowStartIndex.value + PAGE_SIZE);
});

const pageNumbers = computed(() =>
  Array.from({ length: totalPages.value }, (_, i) => i + 1)
);

const displayRangeText = computed(() => {
  if (totalItems.value === 0) return "0 data";
  const start = rowStartIndex.value + 1;
  const end = Math.min(rowStartIndex.value + PAGE_SIZE, totalItems.value);
  return `Menampilkan ${start}–${end} dari ${totalItems.value} pekerjaan`;
});

const goToPage = (page) => {
  const target = Math.min(Math.max(1, Number(page) || 1), totalPages.value);
  currentPage.value = target;
};

watch(
  () => [props.kegiatanList, currentKategori.value],
  () => {
    currentPage.value = 1;
  }
);

watch(totalPages, (maxPage) => {
  if (currentPage.value > maxPage) {
    currentPage.value = maxPage;
  }
});

const totalPagu = computed(() =>
  (props.kegiatanList || []).reduce((acc, row) => acc + (Number(getPaguAktifDpa(row)) || 0), 0)
);

const totalKontrak = computed(() =>
  (props.kegiatanList || []).reduce((acc, row) => acc + (Number(getNilaiKontrak(row)) || 0), 0)
);

const toggleRowSelection = (id, checked) => {
  if (checked) {
    emit(
      "update:selectedIds",
      Array.from(new Set([...props.selectedIds, id])),
    );
  } else {
    emit(
      "update:selectedIds",
      props.selectedIds.filter((existingId) => existingId !== id),
    );
  }
};
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed bg-white/95 backdrop-blur-xl border-y border-cyan-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)]"
  >
    <div
      v-if="selectedIds.length > 0"
      class="bg-rose-50 border-b border-rose-200"
    >
      <div
        class="sda-inner py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2.5 text-xs">
          <span
            class="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 font-normal text-rose-800"
          >
            {{ selectedIds.length }} Pekerjaan Dipilih
          </span>
          <span class="text-rose-800/85 hidden sm:inline font-normal">
            Siap dihapus sekaligus dari daftar kegiatan.
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="emit('update:selectedIds', [])"
            class="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-100/70 text-rose-800 border border-rose-200 text-xs font-normal transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="isBulkDeleting"
            @click="emit('bulk-delete')"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-normal shadow-xs transition cursor-pointer"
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span>
              {{
                isBulkDeleting
                  ? "Menghapus..."
                  : `Hapus Terpilih (${selectedIds.length})`
              }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <div class="sda-inner py-2">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr
              class="bg-cyan-50/80 border-b-2 border-cyan-200/90 text-[11px] font-normal text-teal-950 uppercase tracking-wider"
            >
              <th class="px-3 py-3.5 text-center w-10">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  :indeterminate="isIndeterminate"
                  @change="emit('toggle-select-all', $event)"
                  title="Pilih Semua Pekerjaan"
                  class="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
              </th>
              <th class="px-2.5 py-3.5 text-center w-12">No.</th>
              <th class="px-3.5 py-3.5 min-w-[175px]">Kode &amp; Uraian Rekening</th>
              <th class="px-3.5 py-3.5 min-w-[190px]">Kegiatan</th>
              <th class="px-3.5 py-3.5 min-w-[215px]">Sub Kegiatan &amp; Sumber Dana</th>
              <th class="px-3.5 py-3.5 min-w-[260px]">Uraian Pekerjaan</th>
              <th class="px-3.5 py-3.5 text-right whitespace-nowrap">
                Pagu Anggaran
              </th>
              <th class="px-3.5 py-3.5 text-right whitespace-nowrap">
                Nilai Kontrak
              </th>
              <th class="px-3.5 py-3.5 min-w-[175px]">{{ penyediaColumnLabel }}</th>
            </tr>
          </thead>
          <tbody
            class="divide-y divide-cyan-100 text-xs font-normal text-teal-950"
          >
            <tr v-if="loading">
              <td
                colspan="9"
                class="px-8 py-10 text-center text-teal-700/75 italic"
              >
                Memuat Data Rekapitulasi Pekerjaan...
              </td>
            </tr>
            <tr v-else-if="totalItems === 0">
              <td
                colspan="9"
                class="px-8 py-12 text-center text-teal-700/75 space-y-3"
              >
                <p class="italic">
                  Belum ada data pekerjaan pada kategori {{ currentKategori }}.
                </p>
              </td>
            </tr>
            <tr
              v-else
              v-for="(item, index) in paginatedKegiatanList"
              :key="item.id || (rowStartIndex + index)"
              :class="[
                selectedIds.includes(item.id)
                  ? 'bg-rose-50/80'
                  : 'hover:bg-cyan-50/50',
                'transition duration-150',
              ]"
            >
              <td class="px-3 py-4 text-center align-top" @click.stop>
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(item.id)"
                  @change="toggleRowSelection(item.id, $event.target.checked)"
                  class="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
              </td>

              <td class="px-2.5 py-4 text-center align-top">
                <span
                  class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-teal-50 border border-teal-200/80 text-teal-800 text-[11px] font-normal"
                >
                  {{ rowStartIndex + index + 1 }}
                </span>
              </td>

              <td class="px-3.5 py-4 align-top">
                <span
                  v-if="getKodeRek(item)"
                  class="inline-block px-2 py-0.5 rounded bg-amber-50 border border-amber-200 font-mono text-[10px] font-normal text-amber-800 mb-1"
                >
                  {{ getKodeRek(item) }}
                </span>
                <p class="text-[11px] text-teal-900/90 font-normal leading-snug">
                  {{ getUraianRek(item) || "-" }}
                </p>
              </td>

              <td class="px-3.5 py-4 align-top">
                <span
                  v-if="getKodeKeg(item)"
                  class="inline-block px-2 py-0.5 rounded bg-teal-50 border border-teal-200 font-mono text-[10px] font-normal text-teal-800 mb-1"
                >
                  {{ getKodeKeg(item) }}
                </span>
                <p
                  class="font-normal text-teal-950 leading-snug text-[11.5px]"
                >
                  {{ getNamaKeg(item) || "-" }}
                </p>
              </td>

              <td class="px-3.5 py-4 align-top">
                <span
                  v-if="getKodeSub(item)"
                  class="inline-block px-2 py-0.5 rounded bg-cyan-50 border border-cyan-200 font-mono text-[10px] font-normal text-cyan-800 mb-1"
                >
                  {{ getKodeSub(item) }}
                </span>
                <p class="font-normal text-teal-950 leading-snug text-[11.5px]">
                  {{ getNamaSub(item) || "-" }}
                </p>
                <div class="mt-1 flex flex-wrap items-center gap-1.5">
                  <span
                    v-if="item.sumber_dana"
                    class="inline-block px-2 py-0.5 rounded-md bg-teal-50/90 border border-teal-200/80 text-[10px] font-normal text-teal-800"
                  >
                    {{ item.sumber_dana }}
                  </span>
                  <span class="text-[10px] font-mono text-teal-700/80">
                    TA {{ item.tahun_anggaran || 2026 }}
                  </span>
                </div>
              </td>

              <td class="px-3.5 py-4 align-top relative" @click.stop>
                <div class="flex items-start gap-1.5">
                  <button
                    type="button"
                    @click="emit('toggle-action-menu', item.id)"
                    class="group/pkg text-left font-normal text-teal-950 hover:text-cyan-700 transition cursor-pointer focus:outline-none text-[12px] leading-snug"
                    title="Klik untuk Edit atau Hapus pekerjaan ini"
                  >
                    <span
                      class="underline decoration-dotted decoration-teal-400 group-hover/pkg:decoration-cyan-600 underline-offset-4"
                    >
                      {{ getJudulPekerjaan(item) }}
                    </span>
                  </button>
                </div>

                <p
                  v-if="item.lokasi && item.lokasi !== 'Kabupaten Karimun'"
                  class="text-[10.5px] text-teal-700/85 mt-1"
                >
                  Lokasi: {{ item.lokasi }}
                </p>

                <div
                  v-if="activeActionRowId === item.id"
                  class="mt-2 inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-cyan-200 shadow-lg z-30"
                >
                  <button
                    type="button"
                    @click="emit('edit', item.id)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-normal transition cursor-pointer"
                  >
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    @click="emit('delete', item.id, getJudulPekerjaan(item))"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-normal transition cursor-pointer"
                  >
                    <span>Hapus</span>
                  </button>

                  <button
                    type="button"
                    @click="emit('close-action-menu')"
                    class="px-2 py-1 rounded-lg text-teal-600 hover:bg-teal-50 text-[11px] font-normal transition cursor-pointer"
                    title="Tutup"
                  >
                    &times;
                  </button>
                </div>
              </td>

              <td
                class="px-3.5 py-4 text-right align-top font-mono font-normal text-amber-700 whitespace-nowrap"
              >
                {{ formatRupiahList(getPaguAktifDpa(item)) }}
              </td>

              <td
                class="px-3.5 py-4 text-right align-top font-mono font-normal text-cyan-700 whitespace-nowrap"
              >
                {{ formatRupiahList(getNilaiKontrak(item)) }}
              </td>

              <td class="px-3.5 py-4 align-top text-teal-900">
                <p class="font-normal leading-snug">
                  {{ item.penyedia_jasa || item.pelaksana || "-" }}
                </p>
                <p
                  v-if="item.nomor_kontrak"
                  class="text-[10.5px] font-mono text-teal-700/80 mt-0.5"
                >
                  {{ item.nomor_kontrak }}
                </p>
                <p
                  v-if="item.tanggal_kontrak || item.tanggal_selesai_kontrak"
                  class="text-[10px] font-mono text-teal-700/75 mt-0.5"
                >
                  {{ formatDateShort(item.tanggal_kontrak) }} &ndash;
                  {{ formatDateShort(item.tanggal_selesai_kontrak) }}
                </p>
              </td>
            </tr>
          </tbody>
          <tfoot v-if="!loading && totalItems > 0" class="bg-cyan-50/60 border-t-2 border-cyan-200 text-xs font-normal text-teal-950">
            <tr>
              <td colspan="6" class="px-3.5 py-3 text-right uppercase tracking-wider text-[11px]">
                Total {{ currentKategori }} ({{ totalItems }} Pekerjaan &bull; Hal {{ currentPage }}/{{ totalPages }})
              </td>
              <td class="px-3.5 py-3 text-right font-mono text-amber-800 whitespace-nowrap">
                {{ formatRupiahList(totalPagu) }}
              </td>
              <td class="px-3.5 py-3 text-right font-mono text-cyan-800 whitespace-nowrap">
                {{ formatRupiahList(totalKontrak) }}
              </td>
              <td class="px-3.5 py-3"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Developer ID: Oultra29 — Navigasi halaman 20 baris per halaman -->
      <div
        v-if="!loading && totalItems > PAGE_SIZE"
        class="mt-2 px-3 py-3 border-t border-cyan-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
      >
        <p class="text-teal-800 font-normal">
          {{ displayRangeText }} <span class="text-teal-600/80">(Maks. {{ PAGE_SIZE }} baris / halaman)</span>
        </p>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            class="px-3 py-1.5 rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 text-teal-900 font-normal transition cursor-pointer disabled:cursor-not-allowed"
          >
            Sebelumnya
          </button>

          <button
            v-for="page in pageNumbers"
            :key="page"
            type="button"
            @click="goToPage(page)"
            class="min-w-[34px] px-2.5 py-1.5 rounded-lg border font-normal transition cursor-pointer"
            :class="
              page === currentPage
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-white text-teal-900 border-cyan-200 hover:bg-cyan-50'
            "
          >
            {{ page }}
          </button>

          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            class="px-3 py-1.5 rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 text-teal-900 font-normal transition cursor-pointer disabled:cursor-not-allowed"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

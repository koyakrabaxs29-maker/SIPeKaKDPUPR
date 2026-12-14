<!--
  Tabel Rekapitulasi Ringkas Kegiatan Full-Bleed - Dashboard Beranda SIPeKaK
  DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { ref, computed, watch } from "vue";
import {
  getKodeKeg,
  getNamaKeg,
  getKodeSub,
  getNamaSub,
  getJudulPekerjaan,
  getPaguAktifDpa,
  getNilaiKontrak,
  formatRupiahList,
} from "../../utils/kegiatanListHelper";

const props = defineProps({
  loading: { type: Boolean, default: true },
  recentActivities: { type: Array, required: true },
  selectedIds: { type: Array, default: () => [] },
  isAllSelected: { type: Boolean, default: false },
  isIndeterminate: { type: Boolean, default: false },
  isBulkDeleting: { type: Boolean, default: false },
  activeActionRowId: { type: [String, Number, null], default: null },
});

const emit = defineEmits([
  "update:selectedIds",
  "toggle-select-all",
  "bulk-delete",
  "toggle-action-menu",
  "close-action-menu",
  "edit",
  "delete",
]);

const pageSize = 5;
const currentPage = ref(1);

const totalPages = computed(() => {
  const total = Array.isArray(props.recentActivities)
    ? props.recentActivities.length
    : 0;
  return Math.max(1, Math.ceil(total / pageSize));
});

const paginatedActivities = computed(() => {
  const list = Array.isArray(props.recentActivities)
    ? props.recentActivities
    : [];
  const start = (currentPage.value - 1) * pageSize;
  return list.slice(start, start + pageSize);
});

const pageNumbers = computed(() => {
  return Array.from({ length: totalPages.value }, (_, idx) => idx + 1);
});

watch(
  () => props.recentActivities.length,
  () => {
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value;
    }
    if (currentPage.value < 1) {
      currentPage.value = 1;
    }
  },
);

const goToPage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
};

const toggleRowSelection = (id, checked) => {
  if (checked) {
    emit("update:selectedIds", Array.from(new Set([...props.selectedIds, id])));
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
      class="bg-gradient-to-r from-teal-50/95 via-cyan-50/95 to-sky-50/95 border-b border-cyan-200/80"
    >
      <div
        class="sda-inner py-4 flex flex-wrap justify-between items-center gap-3"
      >
        <div class="flex items-center space-x-3">
          <div
            class="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-xs"
          >
            <svg
              class="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <div>
            <h3
              class="text-base sm:text-lg font-extrabold text-teal-950 tracking-tight"
            >
              Rekapitulasi Ringkas Kegiatan
            </h3>
          </div>
        </div>

        <router-link
          to="/kegiatan"
          class="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-xs transition duration-200"
        >
          Lihat Semua &rarr;
        </router-link>
      </div>
    </div>

    <div
      v-if="selectedIds.length > 0"
      class="bg-rose-50 border-b border-rose-200"
    >
      <div
        class="sda-inner py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2.5 text-xs">
          <span
            class="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 font-extrabold text-rose-800"
          >
            {{ selectedIds.length }} Paket Dipilih
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="emit('update:selectedIds', [])"
            class="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-100/70 text-rose-800 border border-rose-200 text-xs font-bold transition cursor-pointer"
          >
            Batal Pilih
          </button>
          <button
            type="button"
            :disabled="isBulkDeleting"
            @click="emit('bulk-delete')"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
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
              class="bg-cyan-50/60 border-b-2 border-cyan-200/80 text-[11px] font-extrabold text-teal-900 uppercase tracking-wider"
            >
              <th class="px-3 py-3.5 text-center w-10">
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  :indeterminate="isIndeterminate"
                  @change="emit('toggle-select-all', $event)"
                  title="Pilih Semua Kegiatan"
                  class="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                />
              </th>
              <th class="px-2.5 py-3.5 text-center w-12">No</th>
              <th class="px-3.5 py-3.5 min-w-[190px]">Kegiatan</th>
              <th class="px-3.5 py-3.5 min-w-[210px]">Sub Kegiatan</th>
              <th class="px-3.5 py-3.5 min-w-[240px]">Pekerjaan</th>
              <th class="px-3.5 py-3.5 text-right whitespace-nowrap">
                Nilai Pagu
              </th>
              <th class="px-3.5 py-3.5 text-right whitespace-nowrap">
                Nilai Kontrak
              </th>
            </tr>
          </thead>
          <tbody
            class="divide-y divide-cyan-100 text-xs sm:text-sm font-medium text-teal-950"
          >
            <tr v-if="loading">
              <td
                colspan="7"
                class="px-6 py-8 text-center text-teal-700/75 italic"
              >
                Mengintegrasikan dan memuat data kegiatan...
              </td>
            </tr>
            <tr v-else-if="recentActivities.length === 0">
              <td
                colspan="7"
                class="px-6 py-8 text-center text-teal-700/75 italic"
              >
                Belum ada data paket kegiatan yang tersimpan.
              </td>
            </tr>
            <tr
              v-else
              v-for="(item, index) in paginatedActivities"
              :key="item.id || index"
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
                  class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-teal-50 border border-teal-200/80 text-teal-800 text-[11px] font-extrabold"
                >
                  {{ (currentPage - 1) * pageSize + index + 1 }}
                </span>
              </td>

              <td class="px-3.5 py-4 align-top">
                <span
                  v-if="getKodeKeg(item)"
                  class="inline-block px-2 py-0.5 rounded bg-teal-50 border border-teal-200 font-mono text-[10px] font-extrabold text-teal-800 mb-1"
                >
                  {{ getKodeKeg(item) }}
                </span>
                <p class="font-semibold text-teal-950 leading-snug text-xs">
                  {{ getNamaKeg(item) }}
                </p>
              </td>

              <td class="px-3.5 py-4 align-top">
                <span
                  v-if="getKodeSub(item)"
                  class="inline-block px-2 py-0.5 rounded bg-cyan-50 border border-cyan-200 font-mono text-[10px] font-extrabold text-cyan-800 mb-1"
                >
                  {{ getKodeSub(item) }}
                </span>
                <p class="font-bold text-teal-950 leading-snug text-xs">
                  {{ getNamaSub(item) }}
                </p>
              </td>

              <td class="px-3.5 py-4 align-top font-bold text-teal-950 text-xs">
                {{ getJudulPekerjaan(item) }}
              </td>

              <td
                class="px-3.5 py-4 text-right align-top font-mono font-extrabold text-amber-700 whitespace-nowrap text-xs"
              >
                {{ formatRupiahList(getPaguAktifDpa(item)) }}
              </td>

              <td
                class="px-3.5 py-4 text-right align-top font-mono font-bold text-cyan-700 whitespace-nowrap text-xs"
              >
                {{ formatRupiahList(getNilaiKontrak(item)) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="!loading && recentActivities.length > 0"
        class="py-3.5 px-2 flex flex-wrap items-center justify-between gap-3 border-t border-cyan-100 text-xs"
      >
        <p class="text-teal-800/85 font-medium">
          Menampilkan
          <span class="font-extrabold text-teal-950">
            {{ (currentPage - 1) * pageSize + 1 }}
          </span>
          &ndash;
          <span class="font-extrabold text-teal-950">
            {{ Math.min(currentPage * pageSize, recentActivities.length) }}
          </span>
          dari
          <span class="font-extrabold text-teal-950">
            {{ recentActivities.length }}
          </span>
          paket
        </p>

        <nav
          aria-label="Paginasi Rekapitulasi Ringkas Kegiatan"
          class="inline-flex items-center gap-1.5"
        >
          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            class="px-3 py-1.5 rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 disabled:cursor-not-allowed font-bold text-teal-900 transition cursor-pointer"
          >
            Sebelumnya
          </button>

          <button
            type="button"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            aria-label="Halaman Sebelumnya"
            class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 disabled:cursor-not-allowed font-extrabold text-teal-900 transition cursor-pointer"
          >
            &lt;
          </button>

          <button
            v-for="page in pageNumbers"
            :key="page"
            type="button"
            @click="goToPage(page)"
            :class="[
              page === currentPage
                ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-teal-600 shadow-xs'
                : 'bg-white text-teal-900 border-cyan-200 hover:bg-cyan-50',
              'w-8 h-8 inline-flex items-center justify-center rounded-lg border font-extrabold transition cursor-pointer',
            ]"
          >
            {{ page }}
          </button>

          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            aria-label="Halaman Berikutnya"
            class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 disabled:cursor-not-allowed font-extrabold text-teal-900 transition cursor-pointer"
          >
            &gt;
          </button>

          <button
            type="button"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            class="px-3 py-1.5 rounded-lg border border-cyan-200 bg-white hover:bg-cyan-50 disabled:opacity-45 disabled:cursor-not-allowed font-bold text-teal-900 transition cursor-pointer"
          >
            Selanjutnya
          </button>
        </nav>
      </div>
    </div>
  </section>
</template>
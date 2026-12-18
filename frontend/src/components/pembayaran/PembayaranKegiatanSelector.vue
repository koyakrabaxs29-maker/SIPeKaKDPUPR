<script setup>
import { parseDateToIsoPicker } from "../../utils/kegiatanFormHelper";
const cleanSubKegiatanText = (v) => String(v || "").replace(/^[s*-s*]s*[-–]?s*/g, "").replace(/s+/g, " ").trim();
const cleanNamaPekerjaanText = (v) => String(v || "").replace(/^[s*-s*]s*[-–]?s*/g, "").replace(/s+Bebans+(?:Jasa|Belanja|Modal|Barang|Pegawai).*$/i, "").replace(/s+/g, " ").trim();

/**
 * Komponen Pemilih Judul Pekerjaan (Full-Bleed Tema Segar SDA)
 * Hanya menampilkan pekerjaan yang sudah memiliki kontrak & mendukung pencarian sambil mengetik.
 * SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  modelValue: { type: [String, Number], default: "" },
  daftarKegiatan: { type: Array, required: true, default: () => [] },
  formData: { type: Object, default: () => ({}) },
  pembayaranId: { type: [String, Number, null], default: null },
  loadingInit: { type: Boolean, default: false },
});

const emit = defineEmits(["update:modelValue", "change"]);

const containerRef = ref(null);
const searchQuery = ref("");
const isDropdownOpen = ref(false);
const highlightedIndex = ref(0);

const parseMoneyValue = (val) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^d.-]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

// Developer ID: Oultra29 — Kriteria pekerjaan yang sudah memiliki kontrak
const hasValidContract = (item) => {
  if (!item || typeof item !== "object") return false;
  const nilaiKontrak = Math.max(
    parseMoneyValue(item.nilai_kontrak),
    parseMoneyValue(item.nilai_addendum)
  );
  const nomorKontrak = String(item.nomor_kontrak || "").trim();
  const tanggalKontrak = String(item.tanggal_kontrak || item.tanggal_spk || "").trim();
  const penyedia = String(item.penyedia_jasa || item.nama_perusahaan || item.pelaksana || "").trim();
  const hasPenyedia = penyedia !== "" && penyedia !== "-";

  return nilaiKontrak > 0 || nomorKontrak !== "" || tanggalKontrak !== "" || hasPenyedia;
};

const getItemTitle = (item) =>
  cleanNamaPekerjaanText(item?.pekerjaan || item?.nama_pekerjaan || item?.nama_kegiatan || "");

const getItemContractValue = (item) =>
  Math.max(parseMoneyValue(item?.nilai_kontrak), parseMoneyValue(item?.nilai_addendum));

const contractedKegiatanList = computed(() => {
  const list = Array.isArray(props.daftarKegiatan) ? props.daftarKegiatan : [];
  const filtered = list.filter((item) => hasValidContract(item));

  if (props.modelValue) {
    const activeItem = list.find((k) => String(k.id) === String(props.modelValue));
    if (activeItem && !filtered.some((k) => String(k.id) === String(activeItem.id))) {
      return [activeItem, ...filtered];
    }
  }
  return filtered;
});

const filteredOptions = computed(() => {
  const q = String(searchQuery.value || "").trim().toLowerCase();
  const list = contractedKegiatanList.value;
  if (!q) return list;

  return list.filter((item) => {
    const haystack = [
      getItemTitle(item),
      item.nama_kegiatan,
      item.judul_kegiatan,
      item.sub_kegiatan,
      item.nama_sub_kegiatan,
      item.kode_rekening,
      item.kode_sub_kegiatan,
      item.nomor_kontrak,
      item.penyedia_jasa,
      item.nama_perusahaan,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
});

const selectedItem = computed(
  () =>
    contractedKegiatanList.value.find(
      (k) => String(k.id) === String(props.modelValue),
    ) ||
    props.daftarKegiatan.find(
      (k) => String(k.id) === String(props.modelValue),
    ) ||
    null,
);


const normalizeSelectorFormDates = (fd) => {
  if (!fd || typeof fd !== "object") return;
  for (const key of Object.keys(fd)) {
    if (/^(tanggal_|tgl_)/i.test(key) && fd[key]) {
      fd[key] = parseDateToIsoPicker(fd[key]);
    }
  }
};

const syncFormDataFromKegiatan = (item) => {
  normalizeSelectorFormDates(props.formData);
  if (!item || !props.formData || typeof props.formData !== "object") return;

  const kodeSub = item.kode_sub_kegiatan || "";
  const namaSub = item.nama_sub_kegiatan || "";
  const subKegiatanText = cleanSubKegiatanText(
    item.sub_kegiatan ||
    namaSub || item.sub_kegiatan || "");

  const judulKegiatanText =
    item.judul_kegiatan || item.nama_kegiatan_dpa || item.nama_kegiatan || "";

  const namaPekerjaanText = cleanNamaPekerjaanText(
    item.nama_pekerjaan || item.pekerjaan || item.uraian_rekening || "");

  const lokasiText = item.lokasi_pekerjaan || item.lokasi || "";

  if (judulKegiatanText) {
    props.formData.judul_kegiatan = judulKegiatanText;
    props.formData.nama_kegiatan = judulKegiatanText;
  }
  if (subKegiatanText) {
    props.formData.sub_kegiatan = subKegiatanText;
  }
  if (namaPekerjaanText) {
    props.formData.nama_pekerjaan = namaPekerjaanText;
    props.formData.pekerjaan = namaPekerjaanText;
  }
  if (lokasiText) {
    props.formData.lokasi_pekerjaan = lokasiText;
    props.formData.lokasi = lokasiText;
  }
  if (item.nomor_dppa || item.nomor_dpa) {
    props.formData.nomor_dppa = item.nomor_dppa || item.nomor_dpa;
    props.formData.nomor_dpa = item.nomor_dpa || item.nomor_dppa;
  }
  if (item.kode_bidang) props.formData.kode_bidang = item.kode_bidang;
  if (item.kode_kegiatan) props.formData.kode_kegiatan = item.kode_kegiatan;
  if (kodeSub) props.formData.kode_sub_kegiatan = kodeSub;
  if (item.kode_rekening) props.formData.kode_rekening = item.kode_rekening;
  if (Number(item.pagu_anggaran || 0) > 0) {
    props.formData.pagu_anggaran = Number(item.pagu_anggaran);
  }

  // Developer ID: Oultra29 — Pastikan seluruh field tanggal pada formData berformat YYYY-MM-DD
  const SELECTOR_DATE_KEYS = ["tanggal_dppa","tanggal_spk","tanggal_kontrak","tanggal_bakp","tanggal_bapp","tanggal_bast","tanggal_bast1","tanggal_bapv","tanggal_ba_keterlambatan","tanggal_rencana_selesai","tanggal_selesai_aktual","tanggal_bap","tanggal_bend4","tanggal_surat","tanggal_nota_dinas","tanggal_bast2","tanggal_lhp","tanggal_bayar"];
  for (const key of SELECTOR_DATE_KEYS) {
    if (key in props.formData && props.formData[key]) {
      props.formData[key] = parseDateToIsoPicker(props.formData[key]);
    }
  }
  if (item.tanggal_spk || item.tanggal_kontrak) {
    const isoKontrak = parseDateToIsoPicker(item.tanggal_spk || item.tanggal_kontrak);
    props.formData.tanggal_spk = isoKontrak;
    props.formData.tanggal_kontrak = isoKontrak;
  }
};

const selectKegiatanItem = (item) => {
  if (!item) return;
  syncFormDataFromKegiatan(item);
  searchQuery.value = getItemTitle(item);
  isDropdownOpen.value = false;
  highlightedIndex.value = 0;
  normalizeSelectorFormDates(props.formData);
  emit("update:modelValue", item.id);
  emit("change", item);
};

const clearSelectedKegiatan = () => {
  searchQuery.value = "";
  highlightedIndex.value = 0;
  emit("update:modelValue", "");
  emit("change", null);
  isDropdownOpen.value = true;
};

const handleSearchInput = () => {
  if (props.loadingInit) return;
  isDropdownOpen.value = true;
  highlightedIndex.value = 0;
  if (props.modelValue && selectedItem.value && searchQuery.value !== getItemTitle(selectedItem.value)) {
    emit("update:modelValue", "");
    emit("change", null);
  }
};

const handleSearchFocus = () => {
  if (props.loadingInit) return;
  isDropdownOpen.value = true;
  if (selectedItem.value && searchQuery.value === getItemTitle(selectedItem.value)) {
    searchQuery.value = "";
  }
  highlightedIndex.value = 0;
};

const handleKeyDown = (e) => {
  if (!isDropdownOpen.value && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
    isDropdownOpen.value = true;
    return;
  }
  if (!isDropdownOpen.value) return;

  const total = filteredOptions.value.length;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    if (total > 0) highlightedIndex.value = (highlightedIndex.value + 1) % total;
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (total > 0) highlightedIndex.value = (highlightedIndex.value - 1 + total) % total;
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (total > 0) {
      selectKegiatanItem(filteredOptions.value[highlightedIndex.value] || filteredOptions.value[0]);
    }
  } else if (e.key === "Escape") {
    isDropdownOpen.value = false;
    if (selectedItem.value) {
      searchQuery.value = getItemTitle(selectedItem.value);
    }
  }
};

const handleClickOutside = (e) => {
  if (containerRef.value && !containerRef.value.contains(e.target)) {
    isDropdownOpen.value = false;
    if (selectedItem.value) {
      searchQuery.value = getItemTitle(selectedItem.value);
    }
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
});

watch(
  [() => props.modelValue, () => props.daftarKegiatan],
  ([newVal, list]) => {
    if (!newVal || !Array.isArray(list) || list.length === 0) {
      if (!newVal && !isDropdownOpen.value) {
        searchQuery.value = "";
      }
      return;
    }
    const item = list.find((k) => String(k.id) === String(newVal));
    if (item) {
      syncFormDataFromKegiatan(item);
      if (!isDropdownOpen.value) {
        searchQuery.value = getItemTitle(item);
      }
    }
  },
  { immediate: true, flush: "post" },
);

const formatRupiah = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(val || 0));

import { formatDecimalId } from "../../utils/formatAngkaId";
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed print:hidden bg-gradient-to-r from-cyan-50 via-teal-50/90 to-sky-50 border-y border-cyan-200/90 shadow-[0_8px_24px_rgba(6,182,212,0.08)]"
  >
    <div class="sda-inner py-3 sm:py-3.5 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label
            for="input-cari-judul-pekerjaan"
            class="block font-normal text-teal-950 text-sm sm:text-base mt-0.5"
          >
            Pilih Judul Pekerjaan
          </label>
          <p class="text-[11px] text-teal-800/85">
            Menampilkan {{ contractedKegiatanList.length }} pekerjaan berkontrak &bull; Ketik judul untuk mencari cepat
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            v-if="pembayaranId"
            class="px-3 py-1 rounded-full text-[11px] font-normal bg-emerald-100 text-emerald-800 border border-emerald-300"
          >
            Data Pembayaran Tersimpan (ID #{{ pembayaranId }})
          </span>
        </div>
      </div>

      <!-- Combobox Pencarian Judul Pekerjaan Berkontrak -->
      <div ref="containerRef" class="relative">
        <div class="relative flex items-center">
          <input
            id="input-cari-judul-pekerjaan"
            v-model="searchQuery"
            type="text"
            autocomplete="off"
            :disabled="loadingInit"
            :placeholder="
              loadingInit
                ? 'Memuat daftar judul pekerjaan berkontrak...'
                : 'Ketik judul pekerjaan berkontrak untuk mencari & memilih...'
            "
            @focus="handleSearchFocus"
            @input="handleSearchInput"
            @keydown="handleKeyDown"
            class="w-full bg-white border-2 border-cyan-300 rounded-xl pl-3.5 pr-20 py-2.5 text-xs font-normal text-teal-950 placeholder:font-medium placeholder:text-teal-700/65 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none shadow-xs disabled:opacity-60"
          />

          <div class="absolute right-2.5 flex items-center gap-1">
            <button
              v-if="searchQuery || modelValue"
              type="button"
              @click.stop="clearSelectedKegiatan"
              title="Bersihkan pilihan / pencarian"
              class="px-2 py-0.5 rounded-md text-[11px] font-normal text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              :disabled="loadingInit"
              @click.stop="isDropdownOpen = !isDropdownOpen"
              title="Tampilkan / sembunyikan daftar pekerjaan berkontrak"
              class="px-1.5 py-1 rounded-md text-teal-800 hover:bg-cyan-100/70 transition cursor-pointer"
            >
              <svg
                class="w-4 h-4 transition-transform duration-150"
                :class="isDropdownOpen ? 'rotate-180' : ''"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        <div
          v-if="isDropdownOpen && !loadingInit"
          class="absolute left-0 right-0 mt-1.5 z-40 max-h-72 overflow-y-auto rounded-xl bg-white border-2 border-cyan-300 shadow-2xl divide-y divide-cyan-100"
        >
          <div
            v-if="filteredOptions.length === 0"
            class="px-4 py-4 text-xs text-center text-teal-800/80 italic"
          >
            {{
              contractedKegiatanList.length === 0
                ? "Belum ada data pekerjaan yang memiliki kontrak."
                : `Tidak ditemukan pekerjaan berkontrak yang cocok dengan "${searchQuery}".`
            }}
          </div>

          <button
            v-for="(item, idx) in filteredOptions"
            :key="item.id"
            type="button"
            @mousedown.prevent="selectKegiatanItem(item)"
            @mouseenter="highlightedIndex = idx"
            class="w-full text-left px-3.5 py-2.5 transition cursor-pointer flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
            :class="[
              String(item.id) === String(modelValue)
                ? 'bg-teal-50/90'
                : idx === highlightedIndex
                ? 'bg-cyan-50'
                : 'hover:bg-cyan-50/70',
            ]"
          >
            <div class="space-y-0.5 min-w-0 flex-1">
              <p class="text-xs font-normal text-teal-950 leading-snug">
                {{ getItemTitle(item) }}
              </p>
              <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-teal-800/85">
                <span v-if="item.kode_rekening" class="font-mono font-normal text-amber-800">
                  Rek: {{ item.kode_rekening }}
                </span>
                <span v-if="item.penyedia_jasa && item.penyedia_jasa !== '-'" class="font-normal text-slate-900">
                  &bull; {{ item.penyedia_jasa }}
                </span>
                <span v-if="item.nomor_kontrak" class="font-mono text-cyan-800">
                  &bull; SPK/Kontrak: {{ item.nomor_kontrak }}
                </span>
              </div>
            </div>

            <div class="text-left sm:text-right shrink-0">
              <span class="inline-block px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-[11px] font-normal text-emerald-800">
                {{ formatRupiah(getItemContractValue(item)) }}
              </span>
            </div>
          </button>
        </div>
      </div>

      <!-- Ringkasan Data Otomatis dari SIPD & Kontrak -->
      <div
        v-if="selectedItem"
        class="rounded-2xl bg-white/95 border border-cyan-200 p-3 space-y-2 text-xs shadow-xs"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div
            class="p-2 rounded-lg bg-amber-50/70 border border-amber-200/70"
          >
            <span class="text-[10px] font-normal uppercase text-amber-800 block"
              >Nomor DPA / DPPA</span
            >
            <span class="font-mono font-normal text-amber-900">
              {{
                formData.nomor_dppa ||
                selectedItem.nomor_dpa ||
                "Belum ditautkan ke DPA"
              }}
            </span>
          </div>
          <div class="p-2 rounded-lg bg-sky-50/70 border border-sky-200/70">
            <span class="text-[10px] font-normal uppercase text-sky-800 block"
              >Rek. Bidang / Kegiatan</span
            >
            <span class="font-mono font-normal text-sky-900">
              {{ formData.kode_bidang || "1.03" }} /
              {{ formData.kode_kegiatan || "-" }}
            </span>
          </div>
          <div class="p-2 rounded-lg bg-cyan-50/70 border border-cyan-200/70">
            <span class="text-[10px] font-normal uppercase text-cyan-800 block"
              >Rek. Sub Kegiatan</span
            >
            <span class="font-mono font-normal text-cyan-900">
              {{ formData.kode_sub_kegiatan || "-" }}
            </span>
          </div>
          <div
            class="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200/70"
          >
            <span class="text-[10px] font-normal uppercase text-emerald-800 block"
              >No. Rekening Pekerjaan</span
            >
            <span class="font-mono font-normal text-emerald-900">
              {{ formData.kode_rekening || "-" }}
            </span>
          </div>
        </div>

        <div
          class="pt-2 border-t border-cyan-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          <div>
            <span class="text-[10px] uppercase text-teal-700/75 block"
              >Pagu Anggaran DPA</span
            >
            <span class="font-mono font-normal text-amber-900">
              {{
                `Rp ${formatDecimalId(formData.pagu_anggaran || selectedItem.pagu_anggaran)}`
              }}
            </span>
          </div>
          <div>
            <span class="text-[10px] uppercase text-teal-700/75 block"
              >Nilai Kontrak / SPK</span
            >
            <span class="font-mono font-normal text-teal-950">
              {{
                `Rp ${formatDecimalId(formData.nilai_kontrak || selectedItem.nilai_kontrak)}`
              }}
            </span>
          </div>
          <div>
            <span class="text-[10px] uppercase text-teal-700/75 block"
              >Penyedia Jasa</span
            >
            <span class="font-normal text-slate-900">
              {{
                formData.nama_perusahaan || selectedItem.penyedia_jasa || "-"
              }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

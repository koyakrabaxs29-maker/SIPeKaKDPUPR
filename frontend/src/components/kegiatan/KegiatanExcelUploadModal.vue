<script setup>
/**
 * Modal Unggah Daftar Pekerjaan (Excel / PDF)
 * Mendukung multi-file, drag-and-drop, dan auto-close setelah unggah berhasil.
 * Developer ID / Signature: Oultra29
 */
import { computed, ref, watch } from "vue";
import * as XLSX from "xlsx";
import api from "../../services/api"; // Developer ID: Oultra29
import {
  handleDownloadTemplateExcel,
  parseHierarchicalMatrix,
} from "../../utils/kegiatanExcelParser";
import { parseRkaPdfBuffer } from "../../utils/rkaPdfParser"; // Developer ID: Oultra29

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  defaultKategori: { type: String, default: "perencanaan" },
});

const emit = defineEmits(["update:modelValue", "imported"]);

const fileInputRef = ref(null);
const selectedFileNames = ref([]);
const isDragging = ref(false);
const dragCounter = ref(0);
const parseError = ref("");
const parsedRows = ref([]);
const isImporting = ref(false);
const importProgress = ref({ current: 0, total: 0, success: 0, failed: 0 });
const importSummaryMessage = ref("");

const selectedFileName = computed(() => {
  if (selectedFileNames.value.length === 0) return "";
  if (selectedFileNames.value.length === 1) return selectedFileNames.value[0];
  return `${selectedFileNames.value.length} berkas (${selectedFileNames.value.join(", ")})`;
});

const validRows = computed(() =>
  parsedRows.value.filter(
    (r) => !r.isExcluded && (!r.issues || r.issues.length === 0),
  ),
);

const excludedCount = computed(
  () => parsedRows.value.filter((r) => r.isExcluded).length,
);

const invalidCount = computed(
  () =>
    parsedRows.value.filter(
      (r) => !r.isExcluded && r.issues && r.issues.length > 0,
    ).length,
);

const resetUploadState = () => {
  selectedFileNames.value = [];
  isDragging.value = false;
  dragCounter.value = 0;
  parseError.value = "";
  parsedRows.value = [];
  importSummaryMessage.value = "";
  importProgress.value = { current: 0, total: 0, success: 0, failed: 0 };
  if (fileInputRef.value) fileInputRef.value.value = "";
};

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      parseError.value = "";
      importSummaryMessage.value = "";
      isDragging.value = false;
      dragCounter.value = 0;
    }
  },
);

const closeModal = () => {
  if (isImporting.value) return;
  parseError.value = "";
  importSummaryMessage.value = "";
  isDragging.value = false;
  dragCounter.value = 0;
  emit("update:modelValue", false);
};

// Developer ID: Oultra29 — Proses satu berkas menggunakan parser PDF/Excel yang sudah teruji tanpa mengubah skema data
const parseSingleFile = async (file) => {
  const lowerName = String(file.name || "").toLowerCase();
  const isAllowed =
    lowerName.endsWith(".xlsx") ||
    lowerName.endsWith(".xls") ||
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".pdf");

  if (!isAllowed) {
    throw new Error(
      `${file.name}: Gunakan berkas Excel (.xlsx / .xls), CSV (.csv), atau PDF (.pdf).`,
    );
  }

  const buffer = await file.arrayBuffer();
  if (lowerName.endsWith(".pdf")) {
    const rows = await parseRkaPdfBuffer(buffer);
    if (!rows || rows.length === 0) {
      throw new Error(
        `${file.name}: Tidak ditemukan item Perencanaan (5.1.02.02.008.00008), Pengawasan (5.1.02.02.008.00021), atau Belanja Modal (5.2...) pada berkas PDF ini.`,
      );
    }
    return rows;
  }

  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames?.[0];
  if (!firstSheetName) {
    throw new Error(`${file.name}: Sheet pada berkas tidak ditemukan.`);
  }

  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error(`${file.name}: Berkas spreadsheet kosong.`);
  }

  const rows = parseHierarchicalMatrix(matrix);
  if (!rows || rows.length === 0) {
    throw new Error(`${file.name}: Tidak ada baris data yang dapat diproses.`);
  }

  return rows;
};

// Developer ID: Oultra29 — Menangani multi-file dari input file maupun drag-and-drop
const processIncomingFiles = async (fileList) => {
  const files = Array.from(fileList || []);
  if (files.length === 0 || isImporting.value) return;

  parseError.value = "";
  importSummaryMessage.value = "";

  const errors = [];
  const aggregatedRows = [...parsedRows.value];
  const updatedNames = [...selectedFileNames.value];

  for (const file of files) {
    try {
      const rows = await parseSingleFile(file);
      const taggedRows = rows.map((r) => ({
        ...r,
        source_file: file.name,
      }));
      aggregatedRows.push(...taggedRows);
      if (!updatedNames.includes(file.name)) {
        updatedNames.push(file.name);
      }
    } catch (err) {
      console.error("[Oultra29] Gagal membaca berkas:", file.name, err);
      errors.push(err?.message || `Gagal membaca berkas ${file.name}`);
    }
  }

  selectedFileNames.value = updatedNames;
  parsedRows.value = aggregatedRows;

  if (errors.length > 0) {
    parseError.value = errors.join(" | ");
  }
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const handleFileChange = async (event) => {
  await processIncomingFiles(event?.target?.files);
};

const handleDragEnter = (event) => {
  if (isImporting.value) return;
  if (
    event?.dataTransfer?.types &&
    !Array.from(event.dataTransfer.types).includes("Files")
  )
    return;
  dragCounter.value += 1;
  isDragging.value = true;
};

const handleDragOver = (event) => {
  if (isImporting.value) return;
  if (event?.dataTransfer) {
    event.dataTransfer.dropEffect = "copy";
  }
  isDragging.value = true;
};

const handleDragLeave = () => {
  if (isImporting.value) return;
  dragCounter.value = Math.max(0, dragCounter.value - 1);
  if (dragCounter.value === 0) {
    isDragging.value = false;
  }
};

const handleFileDrop = async (event) => {
  dragCounter.value = 0;
  isDragging.value = false;
  if (isImporting.value) return;
  await processIncomingFiles(event?.dataTransfer?.files);
};

const handleProsesUnggah = async () => {
  if (validRows.value.length === 0 || isImporting.value) return;

  isImporting.value = true;
  importSummaryMessage.value = "";
  importProgress.value = {
    current: 0,
    total: validRows.value.length,
    success: 0,
    failed: 0,
  };

  for (const row of validRows.value) {
    importProgress.value.current += 1;

    const payload = {
      developer_id: "Oultra29",
      tahun_anggaran: row.tahun_anggaran ? String(row.tahun_anggaran) : "2026",
      sumber_dana: row.sumber_dana || "APBD",
      kode_rekening:
        row.no_rek_pekerjaan ||
        row.no_rek_belanja ||
        row.no_rek_sub_kegiatan ||
        row.no_rek_kegiatan ||
        "",
      kode_rekening_kegiatan: row.no_rek_kegiatan || "",
      kode_rekening_sub: row.no_rek_sub_kegiatan || "",
      kode_rekening_belanja: row.no_rek_belanja || "",
      kode_rekening_pekerjaan: row.no_rek_pekerjaan || "",
      nama_kegiatan: row.judul_kegiatan || "",
      sub_kegiatan: row.judul_sub_kegiatan || "",
      nama_pekerjaan: row.judul_pekerjaan,
      judul_pekerjaan: row.judul_pekerjaan,
      pekerjaan: row.judul_pekerjaan,
      jenis_belanja: row.jenis_belanja || "",
      jenis_pekerjaan: row.jenis_pekerjaan_label || "",
      kategori: row.kategori || props.defaultKategori || "perencanaan",
      pagu_anggaran: row.pagu_anggaran ?? 0,
      nilai_kontrak: row.nilai_kontrak ?? 0,
      penyedia_jasa: row.penyedia_jasa || "-",
      jangka_waktu: row.jangka_waktu || "",
      tanggal_spk: row.tanggal_spk || null,
      tanggal_kontrak: row.tanggal_spk || null,
      nama_ppk: row.nama_ppk || "",
      ppk_nama: row.nama_ppk || "",
      pptk: row.pptk || "",
      pptk_nama: row.pptk || "",
    };

    try {
      await api.post("/kegiatan", payload);
      importProgress.value.success += 1;
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "400 Bad Request";
      console.error(
        "[Oultra29] Gagal mengunggah baris kegiatan:",
        Array.isArray(serverMsg) ? serverMsg.join("; ") : serverMsg,
        err?.response?.data || err,
      );
      if (!parseError.value) {
        parseError.value = `Detail error server (${row.no_urut}): ${
          Array.isArray(serverMsg) ? serverMsg.join(", ") : serverMsg
        }`;
      }
      importProgress.value.failed += 1;
    }
  }

  isImporting.value = false;
  emit("imported");

  // Developer ID: Oultra29 — Tutup modal otomatis setelah seluruh item berhasil diunggah
  if (importProgress.value.failed === 0 && importProgress.value.success > 0) {
    resetUploadState();
    emit("update:modelValue", false);
    return;
  }

  importSummaryMessage.value = `Selesai: ${importProgress.value.success} berhasil, ${importProgress.value.failed} gagal.`;
};

const formatRupiahPreview = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);
</script>

<template>
  <div
    v-if="modelValue"
    data-developer-id="Oultra29"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
    @dragenter.prevent="handleDragEnter"
    @dragover.prevent="handleDragOver"
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleFileDrop"
  >
    <div
      class="relative bg-white rounded-2xl border shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden transition-all"
      :class="
        isDragging
          ? 'border-teal-500 ring-4 ring-teal-400/40'
          : 'border-cyan-200'
      "
    >
      <div
        v-if="isDragging"
        class="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-teal-900/75 backdrop-blur-xs text-white p-6 text-center"
      >
        <div
          class="px-6 py-5 rounded-2xl border-2 border-dashed border-cyan-200 bg-teal-950/60 space-y-1.5"
        >
          <p class="text-base font-extrabold tracking-tight">
            Lepaskan Berkas Excel/PDF di Sini
          </p>
          <p class="text-xs text-cyan-100">
            Mendukung unggah beberapa berkas sekaligus (.xlsx, .xls, .csv, .pdf)
          </p>
        </div>
      </div>

      <div
        class="px-6 py-4 bg-white text-slate-900 flex items-center justify-between"
      >
        <div>
          <h3 class="text-base sm:text-lg font-extrabold tracking-tight">
            Unggah Daftar Pekerjaan (Excel/PDF)
          </h3>
        </div>
        <button
          type="button"
          :disabled="isImporting"
          @click="closeModal"
          class="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-slate-900 font-bold cursor-pointer disabled:opacity-50"
          title="Tutup"
        >
          &times;
        </button>
      </div>

      <div class="p-6 overflow-y-auto space-y-5 flex-1">
        <div
          class="p-4 rounded-xl border-2 border-dashed transition flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          :class="
            isDragging
              ? 'bg-teal-50 border-teal-500'
              : 'bg-cyan-50/70 border-cyan-300 hover:border-teal-400'
          "
        >
          <div class="space-y-1">
            <p
              class="text-xs font-extrabold text-teal-950 uppercase tracking-wide"
            >
              Unduh Data Kegiatan dan Pekerjaan
            </p>
            <p class="text-[11px] text-teal-800">
              Pilih atau seret &amp; lepas
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <label
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-900 text-md font-bold transition cursor-pointer shadow-xs"
            >
              <span>Pilih File</span>
              <input
                ref="fileInputRef"
                type="file"
                multiple
                accept=".xlsx,.xls,.csv,.pdf,application/pdf"
                class="hidden"
                @change="handleFileChange"
              />
            </label>
            <button
              v-if="selectedFileName || parsedRows.length > 0"
              type="button"
              :disabled="isImporting"
              @click="resetUploadState"
              class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              Reset
            </button>
          </div>
        </div>

        <div
          v-if="selectedFileName"
          class="text-xs font-semibold text-teal-900 flex items-center justify-between gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200"
        >
          <span class="truncate"
            >Berkas terpilih:
            <strong class="font-mono">{{ selectedFileName }}</strong></span
          >
          <span v-if="parsedRows.length > 0" class="text-teal-700 shrink-0">
            {{ validRows.length }} siap diunggah
          </span>
        </div>

        <div
          v-if="parseError"
          class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"
        >
          {{ parseError }}
        </div>

        <div
          v-if="importSummaryMessage"
          class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800"
        >
          {{ importSummaryMessage }}
        </div>

        <div v-if="parsedRows.length > 0" class="space-y-3">
          <div
            class="flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold"
              >
                Total Baris: {{ parsedRows.length }}
              </span>
              <span
                class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold border border-emerald-200"
              >
                Siap Impor: {{ validRows.length }}
              </span>
              <span
                v-if="excludedCount > 0"
                class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold border border-amber-200"
              >
                Diabaikan (Non-Pekerjaan): {{ excludedCount }}
              </span>
              <span
                v-if="invalidCount > 0"
                class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 font-bold border border-rose-200"
              >
                Perlu Perbaikan: {{ invalidCount }}
              </span>
            </div>
          </div>

          <div v-if="isImporting" class="space-y-1.5">
            <div class="flex justify-between text-xs font-bold text-teal-900">
              <span
                >Mengunggah {{ importProgress.current }} /
                {{ importProgress.total }}...</span
              >
              <span
                >{{ importProgress.success }} berhasil,
                {{ importProgress.failed }} gagal</span
              >
            </div>
            <div class="w-full h-2.5 bg-cyan-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-teal-600 to-cyan-500 transition-all duration-200"
                :style="{
                  width: `${
                    importProgress.total > 0
                      ? Math.round(
                          (importProgress.current / importProgress.total) * 100,
                        )
                      : 0
                  }%`,
                }"
              ></div>
            </div>
          </div>

          <div
            class="overflow-x-auto border border-cyan-200 rounded-xl max-h-80"
          >
            <table class="w-full text-left border-collapse text-xs">
              <thead
                class="bg-cyan-50/90 text-teal-950 font-extrabold sticky top-0"
              >
                <tr>
                  <th class="px-3 py-2.5 w-12 text-center">No</th>
                  <th class="px-3 py-2.5">Uraian Pekerjaan</th>
                  <th class="px-3 py-2.5">Kategori</th>
                  <th class="px-3 py-2.5 text-right">Pagu</th>
                  <th class="px-3 py-2.5 text-right">Kontrak</th>
                  <th class="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-cyan-100">
                <tr
                  v-for="(row, idx) in parsedRows"
                  :key="idx"
                  :class="
                    row.isExcluded
                      ? 'bg-slate-50/80 text-slate-400'
                      : row.issues && row.issues.length > 0
                        ? 'bg-rose-50/60'
                        : 'hover:bg-cyan-50/40'
                  "
                >
                  <td class="px-3 py-2 text-center font-mono">{{ idx + 1 }}</td>
                  <td class="px-3 py-2 font-semibold text-teal-950">
                    {{ row.judul_pekerjaan || row.uraian_raw || "-" }}
                  </td>
                  <td class="px-3 py-2 uppercase text-[11px] font-bold">
                    {{ row.kategori || defaultKategori }}
                  </td>
                  <td class="px-3 py-2 text-right font-mono">
                    {{ formatRupiahPreview(row.pagu_anggaran) }}
                  </td>
                  <td class="px-3 py-2 text-right font-mono">
                    {{ formatRupiahPreview(row.nilai_kontrak) }}
                  </td>
                  <td class="px-3 py-2">
                    <span
                      v-if="row.isExcluded"
                      class="px-2 py-0.5 rounded bg-slate-200/80 text-slate-600 text-[10px] font-bold"
                    >
                      Diabaikan
                    </span>
                    <span
                      v-else-if="row.issues && row.issues.length > 0"
                      class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold"
                    >
                      {{ row.issues.join(", ") }}
                    </span>
                    <span
                      v-else
                      class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold"
                    >
                      Siap
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div
        class="px-6 py-4 bg-slate-50 border-t border-cyan-100 flex items-center justify-end gap-3"
      >
        <button
          type="button"
          :disabled="isImporting"
          @click="closeModal"
          class="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold transition cursor-pointer disabled:opacity-50"
        >
          Tutup
        </button>
        <button
          type="button"
          :disabled="validRows.length === 0 || isImporting"
          @click="handleProsesUnggah"
          class="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
        >
          {{
            isImporting
              ? "Mengunggah..."
              : `Simpan ${validRows.length} Pekerjaan`
          }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* [Oultra29:OULTRA29_KEGIATAN_FORM_CONTRAST] Form input kegiatan putih & teks kontras */
:deep(.modal-card),
:deep(form),
:deep(label),
:deep(p),
:deep(h1),
:deep(h2),
:deep(h3),
:deep(span) {
  color: #0f172a;
}
:deep(input),
:deep(select),
:deep(textarea) {
  background-color: #ffffff;
  color: #0f172a;
  border-color: #cbd5e1;
}
</style>

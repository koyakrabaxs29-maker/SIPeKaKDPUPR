<!--
  Tab Preferensi Sistem & Cetak Dokumen - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
import { onMounted, reactive } from 'vue';

const emit = defineEmits(['notify']);

const STORAGE_KEY = 'sipekak_user_preferences';

const prefs = reactive({
  ukuranKertasDefault: '8.5x13',
  tampilkanKopOtomatis: true,
  tahunAnggaranAktif: '2026'
});

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      Object.assign(prefs, JSON.parse(saved));
    }
  } catch {
    // Gunakan nilai default jika gagal parse
  }
});

const simpanPreferensi = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prefs }));
  emit('notify', {
    type: 'success',
    message: 'Preferensi sistem & cetak dokumen berhasil disimpan.'
  });
};
</script>

<template>
  <div data-developer-id="Oultra29" class="space-y-5 border border-[#1D4ED8]/30">
    <div class="pb-4 border-b border-sky-100">
      <h3 class="text-base font-extrabold text-slate-900">
        Preferensi Sistem &amp; Cetak Dokumen
      </h3>
      <p class="text-xs text-blue-700/80 mt-0.5">
        Pengaturan standar pencetakan dokumen BAST I, BAKP, BAP, dan tampilan kerja.
      </p>
    </div>

    <form @submit.prevent="simpanPreferensi" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#1D4ED8]/30">
        <div class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs">
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-2">
            Ukuran Kertas Standar Dokumen
          </label>
          <select
            v-model="prefs.ukuranKertasDefault"
            class="w-full px-3.5 py-2.5 rounded-xl bg-sky-50/40 border border-sky-200 focus:border-blue-600 focus:outline-none text-xs font-bold text-slate-900 cursor-pointer"
          >
            <option value="8.5x13">Folio / F4 (8.5" &times; 13" Portrait)</option>
            <option value="A4">A4 (210mm &times; 297mm Portrait)</option>
          </select>
        </div>

        <div class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs">
          <label class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-2">
            Tahun Anggaran Aktif
          </label>
          <select
            v-model="prefs.tahunAnggaranAktif"
            class="w-full px-3.5 py-2.5 rounded-xl bg-sky-50/40 border border-sky-200 focus:border-blue-600 focus:outline-none text-xs font-extrabold text-sky-800 cursor-pointer"
          >
            <option value="2026">Tahun Anggaran 2026</option>
            <option value="2025">Tahun Anggaran 2025</option>
          </select>
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs flex items-center justify-between gap-4">
        <div>
          <div class="text-xs font-extrabold text-slate-900">
            Sertakan Kop Dinas PUPR Otomatis
          </div>
          <div class="text-[11px] text-blue-700/80 mt-0.5">
            Menampilkan kop surat resmi DPUPR Kabupaten Karimun saat pratinjau cetak dokumen.
          </div>
        </div>
        <input
          v-model="prefs.tampilkanKopOtomatis"
          type="checkbox"
          class="w-4 h-4 accent-teal-600 rounded cursor-pointer"
        />
      </div>

      <div class="pt-2">
        <button
          type="submit"
          class="px-5 py-2.5 rounded-xl bg-white from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 text-xs font-extrabold shadow-xs transition cursor-pointer"
        >
          Simpan Preferensi
        </button>
      </div>
    </form>
  </div>
</template>
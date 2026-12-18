<script setup>
/**
- Form Bagian III: Data Kegiatan, Sub Kegiatan & Pekerjaan (Layout Kompak Desktop)
- Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
- SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import { onMounted, watch , ref} from "vue";
import { parseDateToIsoPicker } from "../../utils/kegiatanFormHelper";

const props = defineProps({ formData: { type: Object, required: true } });

const angkaKeTerbilang = (n) => {
  const num = Math.floor(Math.abs(Number(n) || 0));
  if (num === 0) return "";
  const satuan = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
  const konversi = (x) => {
    if (x < 12) return satuan[x];
    if (x < 20) return `${konversi(x - 10)} Belas`;
    if (x < 100) return `${konversi(Math.floor(x / 10))} Puluh ${konversi(x % 10)}`.trim();
    if (x < 200) return `Seratus ${konversi(x - 100)}`.trim();
    if (x < 1000) return `${konversi(Math.floor(x / 100))} Ratus ${konversi(x % 100)}`.trim();
    if (x < 2000) return `Seribu ${konversi(x - 1000)}`.trim();
    if (x < 1000000) return `${konversi(Math.floor(x / 1000))} Ribu ${konversi(x % 1000)}`.trim();
    if (x < 1000000000) return `${konversi(Math.floor(x / 1000000))} Juta ${konversi(x % 1000000)}`.trim();
    if (x < 1000000000000) return `${konversi(Math.floor(x / 1000000000))} Miliar ${konversi(x % 1000000000)}`.trim();
    return `${konversi(Math.floor(x / 1000000000000))} Triliun ${konversi(x % 1000000000000)}`.trim();
  };
  return `${konversi(num)} Rupiah`;
};

watch(
  () => props.formData.nilai_kontrak,
  (val) => {
    const nominal = Number(val || 0);
    if (nominal > 0) {
      props.formData.terbilang_kontrak = angkaKeTerbilang(nominal);
    }
  },
  { immediate: true }
);

import { formatDecimalId, parseDecimalId } from "../../utils/formatAngkaId";

// Developer ID: Oultra29 — State tampilan teks berformat titik ribuan & koma desimal untuk Nilai Kontrak
const nilaiKontrakText = ref(formatDecimalId(props.formData.nilai_kontrak));
const isEditingKontrak = ref(false);

watch(
  () => props.formData.nilai_kontrak,
  (val) => {
    if (!isEditingKontrak.value) {
      nilaiKontrakText.value = formatDecimalId(val);
    }
  },
  { immediate: true }
);

const onNilaiKontrakInput = (e) => {
  const rawText = e.target.value;
  nilaiKontrakText.value = rawText;
  props.formData.nilai_kontrak = parseDecimalId(rawText);
};

const onNilaiKontrakFocus = () => {
  isEditingKontrak.value = true;
};

const onNilaiKontrakBlur = () => {
  isEditingKontrak.value = false;
  const parsed = parseDecimalId(nilaiKontrakText.value);
  props.formData.nilai_kontrak = parsed;
  nilaiKontrakText.value = formatDecimalId(parsed);
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="rounded-2xl bg-white/95 backdrop-blur-xl p-4 sm:p-5 border border-cyan-200/90 shadow-[0_8px_22px_rgba(6,182,212,0.07)] space-y-3 text-teal-950"
  >
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-cyan-100 pb-2">
      <h3 class="text-xs sm:text-sm font-normal text-teal-950 uppercase tracking-wide">
        III. Data Kegiatan, Sub Kegiatan &amp; Pekerjaan
      </h3>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Judul Kegiatan (DPA)</label>
        <input
          v-model="formData.judul_kegiatan"
          type="text"
          placeholder="Judul Kegiatan sesuai DPA"
          class="w-full bg-cyan-50/45 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Sub Kegiatan (Kode &amp; Uraian DPA)</label>
        <input
          v-model="formData.sub_kegiatan"
          type="text"
          placeholder="Kode & Nama Sub Kegiatan"
          class="w-full bg-cyan-50/45 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama / Judul Pekerjaan *</label>
        <input
          v-model="formData.nama_pekerjaan"
          type="text"
          required
          placeholder="Judul Pekerjaan"
          class="w-full bg-cyan-50/45 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Lokasi Pekerjaan</label>
        <input
          v-model="formData.lokasi_pekerjaan"
          type="text"
          placeholder="Lokasi Pekerjaan"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor SPK / Kontrak</label>
        <input
          v-model="formData.nomor_spk"
          type="text"
          placeholder="Nomor SPK/Kontrak"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal SPK / Kontrak</label>
        <input
          v-model="formData.tanggal_spk"
          type="date"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none font-mono cursor-pointer"
        />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nilai Kontrak (Rp.) *</label>
        <input
          :value="nilaiKontrakText"
          @input="onNilaiKontrakInput"
          @focus="onNilaiKontrakFocus"
          @blur="onNilaiKontrakBlur"
          type="text"
          inputmode="decimal"
          placeholder="0,00"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-amber-900 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Terbilang Nilai Kontrak (Otomatis)</label>
        <input
          v-model="formData.terbilang_kontrak"
          type="text"
          placeholder="Otomatis terisi dari Nilai Kontrak"
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs italic text-teal-800 focus:border-teal-600 focus:outline-none"
        />
      </div>
    </div>
  </div>
</template>

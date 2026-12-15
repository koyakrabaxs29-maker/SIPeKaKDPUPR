<script setup>
/**
 * Form Bagian V: Berita Acara, Kwitansi & Rincian Pembayaran (10 Dokumen)
 * Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
 * SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { onMounted, ref, watch } from 'vue';
import { parseDateToIsoPicker } from '../../utils/kegiatanFormHelper';
import { defaultChecklistItems } from '../../composables/usePembayaranStore';

const props = defineProps({ formData: { type: Object, required: true } });
defineEmits(['hitung-persen', 'tarik-progres']);

const showDokumenTambahan = ref(false);

const opsiPph = [
  { label: 'PPh Pasal 4(2) Jasa Konstruksi (1,75%)', tarif: 1.75 },
  { label: 'PPh Pasal 4(2) Jasa Konstruksi (2%)', tarif: 2 },
  { label: 'PPh Pasal 4(2) Jasa Konstruksi (2,65%)', tarif: 2.65 },
  { label: 'PPh Pasal 23 Jasa Konsultansi / Lainnya (2%)', tarif: 2 },
  { label: 'Tanpa Potongan PPh (0%)', tarif: 0 }
];

const handlePilihJenisPph = () => {
  const found = opsiPph.find((item) => item.label === props.formData.jenis_pph);
  if (found) {
    props.formData.tarif_pph = found.tarif;
  }
};

const hitungHariTerlambatOtomatis = () => {
  const tglRencana = props.formData.tanggal_rencana_selesai;
  const tglAktual = props.formData.tanggal_selesai_aktual;
  if (!tglRencana || !tglAktual) return;
  const d1 = new Date(tglRencana);
  const d2 = new Date(tglAktual);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return;
  const selisihMs = d2.getTime() - d1.getTime();
  const selisihHari = Math.max(0, Math.ceil(selisihMs / (1000 * 60 * 60 * 24)));
  props.formData.hari_terlambat = selisihHari;
};

const tambahItemPotongVolume = () => {
  if (!Array.isArray(props.formData.items_potong_volume)) {
    props.formData.items_potong_volume = [];
  }
  props.formData.items_potong_volume.push({
    uraian: '',
    satuan: 'm³',
    vol_kontrak: 0,
    vol_terpasang: 0,
    harga_satuan: 0
  });
};

const hapusItemPotongVolume = (idx) => {
  if (Array.isArray(props.formData.items_potong_volume)) {
    props.formData.items_potong_volume.splice(idx, 1);
  }
};

const terapkanPotonganKePembayaran = () => {
  const kontrak = Number(props.formData.nilai_kontrak) || 0;
  const potongan = Number(props.formData.nilai_potong_volume) || 0;
  if (kontrak > 0) {
    props.formData.jumlah_pembayaran = Math.max(0, kontrak - potongan);
  }
};

const pastikanChecklistTerisi = () => {
  if (!Array.isArray(props.formData.checklist_items) || props.formData.checklist_items.length === 0) {
    props.formData.checklist_items = JSON.parse(JSON.stringify(defaultChecklistItems));
  }
};

const formatAngka = (val) => formatDecimalId(val ?? 0); // Oultra29

const BA_DATE_FIELDS = ["tanggal_bakp","tanggal_bast","tanggal_ba_keterlambatan","tanggal_bapv","tanggal_bap","tanggal_bend4","tanggal_nota_dinas","tanggal_bast2","tanggal_lhp"]; // Developer ID: Oultra29
const normalisasiTanggalBeritaAcara = () => {
  const fd = props.formData;
  if (!fd || typeof fd !== "object") return;
  for (const field of BA_DATE_FIELDS) {
    if (fd[field]) {
      const iso = parseDateToIsoPicker(fd[field]);
      if (iso && fd[field] !== iso) fd[field] = iso;
    }
  }
};

onMounted(normalisasiTanggalBeritaAcara);
watch(
  () => BA_DATE_FIELDS.map((k) => props.formData?.[k]).join("|"),
  normalisasiTanggalBeritaAcara
);


import { formatDecimalId, parseDecimalId } from "../../utils/formatAngkaId";

// Developer ID: Oultra29 — Helper format desimal Indonesia (titik ribuan, koma desimal) pada FormBeritaAcara
const jumlahBayarText = ref(formatDecimalId(props.formData.jumlah_pembayaran));
const isEditingJumlahBayar = ref(false);

watch(
  () => props.formData.jumlah_pembayaran,
  (val) => {
    if (!isEditingJumlahBayar.value) {
      jumlahBayarText.value = formatDecimalId(val);
    }
  },
  { immediate: true }
);

const onJumlahBayarInput = (e) => {
  const rawText = e.target.value;
  jumlahBayarText.value = rawText;
  props.formData.jumlah_pembayaran = parseDecimalId(rawText);
};

const onJumlahBayarFocus = () => {
  isEditingJumlahBayar.value = true;
};

const onJumlahBayarBlur = () => {
  isEditingJumlahBayar.value = false;
  const parsed = parseDecimalId(jumlahBayarText.value);
  props.formData.jumlah_pembayaran = parsed;
  jumlahBayarText.value = formatDecimalId(parsed);
};

const bagianKontrakText = ref(formatDecimalId(props.formData.nilai_bagian_kontrak_denda));
const isEditingBagianKontrak = ref(false);

watch(
  () => props.formData.nilai_bagian_kontrak_denda,
  (val) => {
    if (!isEditingBagianKontrak.value) {
      bagianKontrakText.value = formatDecimalId(val);
    }
  },
  { immediate: true }
);

const onBagianKontrakInput = (e) => {
  const rawText = e.target.value;
  bagianKontrakText.value = rawText;
  props.formData.nilai_bagian_kontrak_denda = parseDecimalId(rawText);
};

const onBagianKontrakFocus = () => {
  isEditingBagianKontrak.value = true;
};

const onBagianKontrakBlur = () => {
  isEditingBagianKontrak.value = false;
  const parsed = parseDecimalId(bagianKontrakText.value);
  props.formData.nilai_bagian_kontrak_denda = parsed;
  bagianKontrakText.value = formatDecimalId(parsed);
};
</script>

<template>
  <div data-developer-id="Oultra29" class="rounded-2xl bg-white/95 backdrop-blur-xl p-4 sm:p-5 border border-sky-200/90 shadow-[0_8px_22px_rgba(6,182,212,0.07)] space-y-2.5 text-slate-900">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-100 pb-2">
      <h3 class="text-xs sm:text-sm font-normal text-slate-900 uppercase tracking-wide">
        V. Berita Acara, Nota Dinas, Bend 4 BT, Pajak &amp; Kwitansi (10 Dokumen)
      </h3>
    </div>

    <!-- A. BAKP & BAST (Dokumen 1 & 2) -->
    <div class="space-y-2.5 border border-[#1D4ED8]/30">
      <div class="text-[11px] font-normal text-slate-900 uppercase tracking-wider bg-white px-3 py-1.5 rounded-lg border border-sky-200/70">
        A. Berita Acara Kemajuan Pekerjaan (BAKP) &amp; Serah Terima (BAST)
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#1D4ED8]/30">
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BAKP</label>
          <input v-model="formData.nomor_bakp" type="text" placeholder="Contoh: 610/DPUPR-SDA/BAKP/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BAKP</label>
          <input v-model="formData.tanggal_bakp" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Minggu ke</label>
          <input v-model="formData.minggu_ke" type="text" placeholder="Contoh: IV (Empat)" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Bulan ke</label>
          <input v-model="formData.bulan_ke" type="text" placeholder="Contoh: 2 (Dua)" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Persentase Capaian / Termin (%)</label>
          <div class="relative">
            <input v-model="formData.persentase" type="number" step="0.01" min="0" max="100" placeholder="100" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs pr-10 font-mono font-normal focus:border-blue-600 focus:outline-none" />
            <span class="absolute right-3 top-1.5 text-xs font-normal text-blue-600">%</span>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block font-normal text-slate-900 uppercase text-[11px]">Jumlah yang Dibayarkan (Rp.)</label>
            <button type="button" @click="$emit('hitung-persen')" class="text-[11px] font-normal text-sky-900 hover:text-slate-900 cursor-pointer">
              Hitung dari % Kontrak
            </button>
          </div>
          <input :value="jumlahBayarText" @input="onJumlahBayarInput" @focus="onJumlahBayarFocus" @blur="onJumlahBayarBlur" type="text" inputmode="decimal" placeholder="0,00" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-amber-900 focus:border-blue-600 focus:outline-none" />
        </div>

        <div class="sm:col-span-2 border border-[#1D4ED8]/30">
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Terbilang Jumlah Pembayaran (Otomatis)</label>
          <input v-model="formData.terbilang_pembayaran" type="text" placeholder="Otomatis terisi dari Jumlah Pembayaran" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs italic text-slate-700 focus:border-blue-600 focus:outline-none" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BAST I (PHO)</label>
          <input v-model="formData.nomor_bast" type="text" placeholder="Contoh: 610/DPUPR-SDA/BAST-I/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BAST I (PHO)</label>
          <input v-model="formData.tanggal_bast" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Masa Pelaksanaan Kontrak</label>
          <input v-model="formData.masa_pelaksanaan" type="text" placeholder="Contoh: 60 (Enam Puluh) Hari Kalender" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Masa Pemeliharaan</label>
          <input v-model="formData.masa_pemeliharaan" type="text" placeholder="Contoh: 180 (Seratus Delapan Puluh) Hari Kalender" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
      </div>
    </div>

    <!-- B. Dokumen Kondisional: BA Keterlambatan & BA Pemotongan Volume (Dokumen 3 & 4) -->
    <div class="space-y-2.5 pt-2 border-t border-sky-100">
      <div class="text-[11px] font-normal text-amber-900 uppercase tracking-wider bg-amber-50/90 px-3 py-1.5 rounded-lg border border-amber-200">
        B. Berita Acara Kondisional (Keterlambatan Pekerjaan &amp; Pemotongan Volume)
      </div>

      <!-- Toggle 1: BA Keterlambatan Pekerjaan -->
      <div class="rounded-xl border border-sky-200 bg-sky-50/30 p-4 space-y-2.5">
        <label class="flex items-center gap-3 cursor-pointer select-none">
          <input
            v-model="formData.is_terlambat"
            type="checkbox"
            class="w-4 h-4 rounded border-blue-400 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
          <div>
            <span class="font-normal text-xs text-slate-900 uppercase">
              1. Aktifkan Berita Acara Keterlambatan Pekerjaan (Jika Pekerjaan Terlambat)
            </span>
            <p class="text-[11px] text-blue-700">
              Centang apabila penyelesaian pekerjaan melewati tanggal berakhirnya kontrak / addendum.
            </p>
          </div>
        </label>

        <div v-if="formData.is_terlambat" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-sky-200/70">
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BA Keterlambatan</label>
            <input v-model="formData.nomor_ba_keterlambatan" type="text" placeholder="Contoh: 610/DPUPR-SDA/BA-TL/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BA Keterlambatan</label>
            <input v-model="formData.tanggal_ba_keterlambatan" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
          </div>

          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal Rencana Selesai (Akhir Kontrak)</label>
            <input v-model="formData.tanggal_rencana_selesai" @change="hitungHariTerlambatOtomatis" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal Selesai Pekerjaan Aktual</label>
            <input v-model="formData.tanggal_selesai_aktual" @change="hitungHariTerlambatOtomatis" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
          </div>

          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Jumlah Hari Keterlambatan (Hari Kalender)</label>
            <input v-model.number="formData.hari_terlambat" type="number" min="0" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-rose-700 focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tarif Denda per Hari (Permil / 1000)</label>
            <input v-model.number="formData.tarif_denda_permil" type="number" step="0.1" min="0" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
          </div>

          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Dasar Pengenaan Denda</label>
            <select v-model="formData.dasar_pengenaan_denda" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none">
              <option value="nilai_kontrak">Dari Nilai Kontrak Keseluruhan</option>
              <option value="bagian_kontrak">Dari Nilai Bagian Kontrak yang Belum Selesai</option>
            </select>
          </div>
          <div v-if="formData.dasar_pengenaan_denda === 'bagian_kontrak'">
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nilai Bagian Kontrak (Rp.)</label>
            <input :value="bagianKontrakText" @input="onBagianKontrakInput" @focus="onBagianKontrakFocus" @blur="onBagianKontrakBlur" type="text" inputmode="decimal" placeholder="0,00" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal focus:border-blue-600 focus:outline-none" />
          </div>
          <div :class="formData.dasar_pengenaan_denda === 'bagian_kontrak' ? 'sm:col-span-2' : ''">
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Total Denda Keterlambatan (Otomatis Rp.)</label>
            <input :value="formatAngka(formData.nominal_denda)" readonly type="text" class="w-full bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-rose-700" />
          </div>

          <div class="sm:col-span-2">
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Alasan / Keterangan Keterlambatan</label>
            <textarea v-model="formData.alasan_keterlambatan" rows="2" placeholder="Uraikan penyebab keterlambatan penyelesaian pekerjaan..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"></textarea>
          </div>
        </div>
      </div>

      <!-- Toggle 2: BA Pemotongan Volume Pekerjaan -->
      <div class="rounded-xl border border-sky-200 bg-sky-50/30 p-4 space-y-2.5">
        <label class="flex items-center gap-3 cursor-pointer select-none">
          <input
            v-model="formData.is_potong_volume"
            type="checkbox"
            class="w-4 h-4 rounded border-blue-400 text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
          <div>
            <span class="font-normal text-xs text-slate-900 uppercase">
              2. Aktifkan Berita Acara Pemotongan Volume Pekerjaan (Jika Ada)
            </span>
            <p class="text-[11px] text-blue-700">
              Centang apabila terdapat item pekerjaan yang volumenya berkurang/tidak terpasang sesuai opname lapangan.
            </p>
          </div>
        </label>

        <div v-if="formData.is_potong_volume" class="space-y-2.5 pt-3 border-t border-sky-200/70">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#1D4ED8]/30">
            <div>
              <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BA Pemotongan Volume</label>
              <input v-model="formData.nomor_bapv" type="text" placeholder="Contoh: 610/DPUPR-SDA/BAPV/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
              <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BA Pemotongan Volume</label>
              <input v-model="formData.tanggal_bapv" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
            </div>
            <div class="sm:col-span-2 border border-[#1D4ED8]/30">
              <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Alasan Pemotongan Volume</label>
              <input v-model="formData.alasan_potong_volume" type="text" placeholder="Contoh: Penyesuaian volume terpasang berdasarkan hasil pengukuran bersama (MC-100)" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
          </div>

          <!-- Tabel Item Pemotongan Volume -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-normal text-slate-900 uppercase">Rincian Item Pemotongan Volume</span>
              <button type="button" @click="tambahItemPotongVolume" class="px-3 py-1 rounded-lg bg-white hover:bg-white text-slate-900 text-[11px] font-normal cursor-pointer">
                + Tambah Item
              </button>
            </div>

            <div v-if="formData.items_potong_volume?.length > 0" class="overflow-x-auto rounded-xl border border-sky-200 bg-white">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-sky-50 border-b border-sky-200 text-[10px] font-normal uppercase text-slate-900">
                    <th class="px-2.5 py-2">Uraian Item Pekerjaan</th>
                    <th class="px-2 py-2 w-20">Satuan</th>
                    <th class="px-2 py-2 w-24 text-right">Vol Kontrak</th>
                    <th class="px-2 py-2 w-24 text-right">Vol Terpasang</th>
                    <th class="px-2 py-2 w-32 text-right">Harga Satuan (Rp)</th>
                    <th class="px-2 py-2 w-32 text-right">Nilai Potongan</th>
                    <th class="px-2 py-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-cyan-100">
                  <tr v-for="(row, idx) in formData.items_potong_volume" :key="idx">
                    <td class="p-1.5">
                      <input v-model="row.uraian" type="text" placeholder="Nama item pekerjaan" class="w-full border border-sky-200 rounded-lg px-2 py-1 text-xs" />
                    </td>
                    <td class="p-1.5">
                      <input v-model="row.satuan" type="text" placeholder="m³" class="w-full border border-sky-200 rounded-lg px-2 py-1 text-xs" />
                    </td>
                    <td class="p-1.5">
                      <input v-model.number="row.vol_kontrak" type="number" step="0.01" min="0" class="w-full border border-sky-200 rounded-lg px-2 py-1 text-xs text-right font-mono" />
                    </td>
                    <td class="p-1.5">
                      <input v-model.number="row.vol_terpasang" type="number" step="0.01" min="0" class="w-full border border-sky-200 rounded-lg px-2 py-1 text-xs text-right font-mono" />
                    </td>
                    <td class="p-1.5">
                      <input v-model.number="row.harga_satuan" type="number" min="0" class="w-full border border-sky-200 rounded-lg px-2 py-1 text-xs text-right font-mono" />
                    </td>
                    <td class="p-1.5 text-right font-mono font-normal text-amber-800">
                      {{ formatAngka(Math.max(0, (Number(row.vol_kontrak || 0) - Number(row.vol_terpasang || 0)) * Number(row.harga_satuan || 0))) }}
                    </td>
                    <td class="p-1.5 text-center">
                      <button type="button" @click="hapusItemPotongVolume(idx)" class="text-rose-600 hover:text-rose-800 font-normal cursor-pointer">&times;</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div class="text-xs font-normal text-slate-900">
                Total Pemotongan Volume: <span class="font-mono text-amber-900">Rp {{ formatAngka(formData.nilai_potong_volume) }}</span>
              </div>
              <button
                v-if="Number(formData.nilai_potong_volume) > 0"
                type="button"
                @click="terapkanPotonganKePembayaran"
                class="px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-[11px] font-normal cursor-pointer"
              >
                Sesuaikan Jumlah Pembayaran (Kontrak - Potongan)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- C. BAP, Bend 4 BT, Pajak BT & Kwitansi BT (Dokumen 5, 6, 7 & 8) -->
    <div class="space-y-2.5 pt-2 border-t border-sky-100">
      <div class="text-[11px] font-normal text-slate-900 uppercase tracking-wider bg-white px-3 py-1.5 rounded-lg border border-sky-200/70">
        C. Berita Acara Pembayaran (BAP), Bend 4 BT, Pajak BT &amp; Kwitansi BT
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#1D4ED8]/30">
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BAP (Berita Acara Pembayaran)</label>
          <input v-model="formData.nomor_bap" type="text" placeholder="Contoh: 610/DPUPR-SDA/BAP/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BAP</label>
          <input v-model="formData.tanggal_bap" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor Bukti Kas / Bend 4 BT</label>
          <input v-model="formData.nomor_bend4" type="text" placeholder="Nomor Register / Bukti Kas Bend 4 BT" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal Bend 4 BT</label>
          <input v-model="formData.tanggal_bend4" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor SPM / Pengantar Pencairan</label>
          <input v-model="formData.nomor_spm" type="text" placeholder="Nomor SPM (Opsional)" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Jenis Pembayaran (Bend 4 BT)</label>
          <select v-model="formData.jenis_tagihan_bend4" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none cursor-pointer">
            <option value="LS (Langsung) - Pihak Ketiga">LS (Langsung) - Pihak Ketiga</option>
            <option value="UP / GU / TU - Bendahara Pengeluaran">UP / GU / TU - Bendahara Pengeluaran</option>
          </select>
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor Bukti / Kwitansi BT</label>
          <input v-model="formData.nomor_kwitansi" type="text" placeholder="Kosongkan jika mengikuti Nomor BAP / BKU" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal Kwitansi / Tanda Tangan</label>
          <input v-model="formData.tanggal_surat" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Jenis Potongan PPh (Pajak BT)</label>
          <select
            v-model="formData.jenis_pph"
            @change="handlePilihJenisPph"
            class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none cursor-pointer"
          >
            <option v-for="opsi in opsiPph" :key="opsi.label" :value="opsi.label">
              {{ opsi.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tarif PPh (%)</label>
          <input v-model.number="formData.tarif_pph" type="number" step="0.01" min="0" max="20" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Kode Billing / NTPN PPN (Opsional)</label>
          <input v-model="formData.kode_billing_ppn" type="text" placeholder="Kode Billing / NTPN PPN 11%" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Kode Billing / NTPN PPh (Opsional)</label>
          <input v-model="formData.kode_billing_pph" type="text" placeholder="Kode Billing / NTPN PPh" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
        </div>

        <div class="sm:col-span-2 border border-[#1D4ED8]/30">
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Uraian Tambahan Kwitansi (Opsional)</label>
          <input v-model="formData.uraian_kwitansi" type="text" placeholder="Otomatis dirangkai dari Nama Pekerjaan, Sub Kegiatan, SPK & BAP jika dikosongkan" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
      </div>
    </div>

    <!-- D. Nota Dinas & Lembar Check Dokumen (Dokumen 9 & 10) -->
    <div class="space-y-2.5 pt-2 border-t border-sky-100">
      <div class="text-[11px] font-normal text-slate-900 uppercase tracking-wider bg-white px-3 py-1.5 rounded-lg border border-sky-200/70">
        D. Nota Dinas Permohonan Pembayaran &amp; Lembar Check Dokumen
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#1D4ED8]/30">
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor Nota Dinas</label>
          <input v-model="formData.nomor_nota_dinas" type="text" placeholder="Contoh: 610/ND-SDA/DPUPR/..." class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal Nota Dinas</label>
          <input v-model="formData.tanggal_nota_dinas" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Kepada Yth. (Tujuan Nota Dinas)</label>
          <input v-model="formData.tujuan_nota_dinas" type="text" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Dari (Pengirim Nota Dinas)</label>
          <input v-model="formData.pengirim_nota_dinas" type="text" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Sifat &amp; Lampiran</label>
          <div class="grid grid-cols-2 gap-2 border border-[#1D4ED8]/30">
            <input v-model="formData.sifat_nota_dinas" type="text" placeholder="Penting" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
            <input v-model="formData.lampiran_nota_dinas" type="text" placeholder="1 (Satu) Berkas" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
          </div>
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Perihal Nota Dinas (Opsional)</label>
          <input v-model="formData.perihal_nota_dinas" type="text" placeholder="Otomatis terisi Permohonan Pembayaran Pekerjaan jika dikosongkan" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>

        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama Petugas Verifikator (Check Dokumen)</label>
          <input v-model="formData.nama_verifikator" type="text" placeholder="Nama Staf / Verifikator Keuangan" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
        </div>
        <div>
          <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP Verifikator</label>
          <input v-model="formData.nip_verifikator" type="text" placeholder="NIP Verifikator" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none" />
        </div>
      </div>
    </div>

    <!-- E. Dokumen Pendukung Tambahan & Checklist Berkas -->
    <div class="pt-2 border-t border-sky-100">
      <button
        type="button"
        @click="showDokumenTambahan = !showDokumenTambahan; pastikanChecklistTerisi();"
        class="text-xs font-normal text-slate-800 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer"
      >
        <span>{{ showDokumenTambahan ? '&#9660;' : '&#9654;' }}</span>
        <span>Atur Rincian Lembar Check Dokumen, BAST II (FHO) &amp; LHP Inspektorat</span>
      </button>

      <div v-if="showDokumenTambahan" class="space-y-5 mt-4 pt-4 border-t border-sky-100">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#1D4ED8]/30">
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor BAST II (FHO)</label>
            <input v-model="formData.nomor_bast2" type="text" placeholder="Nomor BAST II" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal BAST II (FHO)</label>
            <input v-model="formData.tanggal_bast2" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor LHP Reviu Inspektorat</label>
            <input v-model="formData.nomor_lhp" type="text" placeholder="Nomor LHP Inspektorat" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none" />
          </div>
          <div>
            <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Tanggal LHP Reviu Inspektorat</label>
            <input v-model="formData.tanggal_lhp" type="date" class="w-full bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none font-mono cursor-pointer" />
          </div>
        </div>

        <!-- Checklist Item Kelengkapan -->
        <div class="rounded-xl border border-sky-200 overflow-hidden bg-white">
          <div class="bg-white px-4 py-2 border-b border-sky-200 text-[11px] font-normal text-slate-900 uppercase">
            Daftar Periksa Kelengkapan Dokumen Pencairan (Tampil di Lembar Check Dokumen)
          </div>
          <div class="divide-y divide-cyan-100 border border-[#1D4ED8]/30">
            <div
              v-for="(chk, idx) in formData.checklist_items"
              :key="chk.id || idx"
              class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2 text-xs"
            >
              <label class="flex items-center gap-2.5 cursor-pointer flex-1">
                <input v-model="chk.ada" type="checkbox" class="w-4 h-4 rounded border-blue-400 text-blue-600" />
                <span :class="chk.ada ? 'font-normal text-slate-900' : 'text-blue-700/70'">
                  {{ idx + 1 }}. {{ chk.uraian }}
                </span>
              </label>
              <input
                v-model="chk.keterangan"
                type="text"
                placeholder="Keterangan..."
                class="sm:w-44 border border-sky-200 rounded-lg px-2.5 py-1 text-[11px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>



<script setup>
/**
- Modal Tambah / Edit Paket Kegiatan - SIPeKaK DPUPR Kabupaten Karimun
- Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */
import { ref, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  isOpen: Boolean,
  isEdit: Boolean,
  initialData: Object,
  kategori: String
});

const emit = defineEmits(['close', 'save']);

const form = ref({
  pekerjaan: '',
  sumberDana: 'APBD',
  nilaiKontrak: 0,
  tanggalKontrak: '',
  penyediaJasa: '',
  keterangan: ''
});

watch(() => props.initialData, (newVal) => {
  if (newVal) {
    form.value = { ...newVal };
  } else {
    form.value = {
      pekerjaan: '',
      sumberDana: 'APBD',
      nilaiKontrak: 0,
      tanggalKontrak: new Date().toISOString().split('T')[0],
      penyediaJasa: '',
      keterangan: ''
    };
  }
}, { immediate: true });

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close');
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});

const handleSubmit = () => {
  emit('save', { ...form.value, nilaiKontrak: Number(form.value.nilaiKontrak) });
};

import { formatDecimalId, parseDecimalId } from "../../utils/formatAngkaId";

// Developer ID: Oultra29 — Format titik ribuan & koma desimal untuk Nilai Kontrak di KegiatanModal
const modalKontrakText = ref(formatDecimalId(form.value?.nilaiKontrak ?? 0));
const isEditingModalKontrak = ref(false);

watch(
  () => form.value?.nilaiKontrak,
  (val) => {
    if (!isEditingModalKontrak.value) {
      modalKontrakText.value = formatDecimalId(val ?? 0);
    }
  },
  { immediate: true }
);

const onModalKontrakInput = (e) => {
  const raw = e.target.value;
  modalKontrakText.value = raw;
  if (form.value) {
    form.value.nilaiKontrak = parseDecimalId(raw);
  }
};

const onModalKontrakFocus = () => {
  isEditingModalKontrak.value = true;
};

const onModalKontrakBlur = () => {
  isEditingModalKontrak.value = false;
  const parsed = parseDecimalId(modalKontrakText.value);
  if (form.value) {
    form.value.nilaiKontrak = parsed;
  }
  modalKontrakText.value = formatDecimalId(parsed);
};
</script>

<template>
  <div
    v-if="isOpen"
    data-developer-id="Oultra29"
    @click.self="emit('close')"
    class="fixed inset-0 z-50 bg-white/40 backdrop-blur-sm flex items-center justify-center p-4"
  >
    <div class="bg-white/95 backdrop-blur-xl max-w-lg w-full rounded-2xl shadow-[0_20px_50px_rgba(13,148,136,0.24)] overflow-hidden border border-sky-200/90 text-slate-900">
      <div class="bg-white from-white via-white to-slate-700 px-6 py-4 text-slate-900 flex justify-between items-center border-b border-sky-300/40">
        <h3 class="font-extrabold text-sm tracking-wide">
          {{ isEdit ? 'Edit Paket Kegiatan' : 'Tambah Paket Kegiatan Baru' }} ({{ (kategori || 'DPUPR').toUpperCase() }})
        </h3>
        <button @click="emit('close')" class="text-sky-100 hover:text-slate-900 font-bold text-lg cursor-pointer">&times;</button>
      </div>

      <form @submit.prevent="handleSubmit" class="p-6 space-y-4 text-xs">
        <div>
          <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Nama Pekerjaan / Paket</label>
          <input
            v-model="form.pekerjaan"
            type="text"
            required
            placeholder="Cth: DED / Pembangunan Tanggul Pengendali Banjir"
            class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 focus:outline-none text-slate-900 font-medium"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Sumber Dana</label>
            <select
              v-model="form.sumberDana"
              class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:outline-none text-slate-900 font-semibold cursor-pointer"
            >
              <option value="APBD">APBD</option>
              <option value="APBD-P">APBD-P</option>
            </select>
          </div>
          <div>
            <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Nilai Kontrak (Rp)</label>
            <input
              :value="modalKontrakText" @input="onModalKontrakInput" @focus="onModalKontrakFocus" @blur="onModalKontrakBlur"
              type="text" inputmode="decimal" placeholder="0,00"
              required
              placeholder="Cth: 150000000"
              class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:outline-none font-mono font-bold text-amber-700"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Tanggal Kontrak</label>
            <input
              v-model="form.tanggalKontrak"
              type="date"
              required
              class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:outline-none font-mono text-slate-900 cursor-pointer"
            />
          </div>
          <div>
            <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Penyedia Jasa</label>
            <input
              v-model="form.penyediaJasa"
              type="text"
              placeholder="Cth: PT. Cipta Karya"
              class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:outline-none text-slate-900"
            />
          </div>
        </div>

        <div>
          <label class="block font-extrabold text-slate-800 uppercase mb-1.5 text-[11px]">Keterangan</label>
          <textarea
            v-model="form.keterangan"
            rows="2"
            placeholder="Catatan tambahan pekerjaan"
            class="w-full px-3.5 py-2.5 bg-white border border-sky-200 rounded-xl focus:border-blue-600 focus:outline-none text-slate-900"
          ></textarea>
        </div>

        <div class="flex justify-end space-x-2.5 pt-3 border-t border-sky-100">
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-slate-800 border border-sky-200 font-bold transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            class="px-5 py-2 rounded-xl bg-white from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 font-extrabold shadow-xs transition cursor-pointer"
          >
            {{ isEdit ? 'Simpan Perubahan' : 'Tambah Kegiatan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
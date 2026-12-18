<script setup>
import { ref, watch } from "vue";
/**
 * View Form Input/Edit Kegiatan SDA
 * SIPeKaK Bidang SDA - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { useKegiatanForm } from "../composables/useKegiatanForm";

const {
  router,
  saving,
  errorMessage,
  isEdit,
  form,
  tanggalSelesai,
  handleSubmit,
} = useKegiatanForm();

import { formatDecimalId, parseDecimalId } from "../utils/formatAngkaId";

// Developer ID: Oultra29 — Format titik ribuan & koma desimal untuk Pagu Anggaran & Nilai Kontrak
const paguAnggaranText = ref(formatDecimalId(form.value?.pagu_anggaran ?? 0));
const isEditingPagu = ref(false);

watch(
  () => form.value?.pagu_anggaran,
  (val) => {
    if (!isEditingPagu.value) {
      paguAnggaranText.value = formatDecimalId(val ?? 0);
    }
  },
  { immediate: true }
);

const onPaguInput = (e) => {
  const raw = e.target.value;
  paguAnggaranText.value = raw;
  if (form.value) {
    form.value.pagu_anggaran = parseDecimalId(raw);
  }
};

const onPaguFocus = () => {
  isEditingPagu.value = true;
};

const onPaguBlur = () => {
  isEditingPagu.value = false;
  const parsed = parseDecimalId(paguAnggaranText.value);
  if (form.value) {
    form.value.pagu_anggaran = parsed;
  }
  paguAnggaranText.value = formatDecimalId(parsed);
};

const nilaiKontrakKegText = ref(formatDecimalId(form.value?.nilai_kontrak ?? 0));
const isEditingKontrakKeg = ref(false);

watch(
  () => form.value?.nilai_kontrak,
  (val) => {
    if (!isEditingKontrakKeg.value) {
      nilaiKontrakKegText.value = formatDecimalId(val ?? 0);
    }
  },
  { immediate: true }
);

const onNilaiKontrakKegInput = (e) => {
  const raw = e.target.value;
  nilaiKontrakKegText.value = raw;
  if (form.value) {
    form.value.nilai_kontrak = parseDecimalId(raw);
  }
};

const onNilaiKontrakKegFocus = () => {
  isEditingKontrakKeg.value = true;
};

const onNilaiKontrakKegBlur = () => {
  isEditingKontrakKeg.value = false;
  const parsed = parseDecimalId(nilaiKontrakKegText.value);
  if (form.value) {
    form.value.nilai_kontrak = parsed;
  }
  nilaiKontrakKegText.value = formatDecimalId(parsed);
};
</script>

<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pb-12">
    <section
      class="sda-full-bleed relative overflow-hidden bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40"
    >
      <div
        class="absolute inset-0 bg-gradient-to-r from-teal-800/88 via-cyan-700/82 to-sky-700/78 pointer-events-none"
      ></div>
      <span
        class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
      ></span>

      <div
        class="sda-inner relative z-10 py-7 sm:py-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div class="max-w-2xl space-y-1.5">
          <span
            class="inline-block px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-[10px] font-extrabold uppercase tracking-widest text-cyan-100"
          >
            Formulir Paket Kegiatan &bull; Bidang SDA
          </span>
          <h2
            class="text-xl sm:text-2xl font-extrabold text-white leading-snug drop-shadow-sm"
          >
            {{ isEdit ? "Edit Data Kegiatan SDA" : "Tambah Kegiatan" }}
          </h2>
          <p
            class="text-xs sm:text-sm text-cyan-50/95 font-medium leading-relaxed"
          >
            {{ activeBidangFullTitle }}
            Ruang Kabupaten Karimun
          </p>
        </div>

        <button
          type="button"
          @click="router.push('/kegiatan')"
          class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 hover:from-sky-500 hover:via-cyan-500 hover:to-teal-500 text-white text-xs font-normal border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
        >
          <div
            class="w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-white flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
          >
            <svg
              class="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </div>
          <span>Kembali</span>
        </button>
      </div>
    </section>

    <div v-if="errorMessage" class="sda-inner">
      <div
        class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold shadow-xs flex justify-between items-center"
      >
        <span>{{ errorMessage }}</span>
        <button
          @click="errorMessage = ''"
          class="font-bold text-rose-900 cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>

    <div class="sda-inner">
      <div
        class="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-xl p-6 sm:p-8 md:p-10 border border-cyan-200/90 shadow-[0_12px_32px_rgba(6,182,212,0.08)] text-teal-950"
      >
        <form
          @submit.prevent="handleSubmit"
          class="relative z-10 space-y-6 text-xs sm:text-sm"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Kategori Kegiatan *
              </label>
              <select
                v-model="form.kategori"
                required
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-semibold"
              >
                <option value="" disabled>-- Pilih Kategori Kegiatan --</option>
                <option value="Perencanaan">Perencanaan</option>
                <option value="Pengawasan">Pengawasan</option>
                <option value="Konstruksi">Konstruksi</option>
              </select>
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Sub Kegiatan *
              </label>
              <input
                v-model="form.nama_kegiatan"
                type="text"
                required
                placeholder="Contoh: Peningkatan Bangunan Perkuatan Tebing"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Judul / Uraian Pekerjaan *
              </label>
              <input
                v-model="form.nama_pekerjaan"
                type="text"
                required
                placeholder="Contoh: Pembangunan Perkuatan Tebing Sungai Karimun"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Lokasi Pekerjaan
              </label>
              <input
                v-model="form.lokasi"
                type="text"
                placeholder="Contoh: Kecamatan Tebing / Karimun"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Sumber Dana *
              </label>
              <input
                v-model="form.sumber_dana"
                type="text"
                required
                placeholder="Contoh: DAU / DAK / APBD"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Tahun Anggaran *
              </label>
              <input
                v-model="form.tahun_anggaran"
                type="text"
                required
                placeholder="2026"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-mono font-bold"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Pagu Anggaran (Rp)
              </label>
              <input
                :value="paguAnggaranText"
                @input="onPaguInput"
                @focus="onPaguFocus"
                @blur="onPaguBlur"
                type="text"
                inputmode="decimal"
                placeholder="Contoh: 200.000.000,00"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-mono font-normal"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Nilai Kontrak (Rp) *
              </label>
              <input
                :value="nilaiKontrakKegText"
                @input="onNilaiKontrakKegInput"
                @focus="onNilaiKontrakKegFocus"
                @blur="onNilaiKontrakKegBlur"
                type="text"
                inputmode="decimal"
                required
                placeholder="Contoh: 150.000.000,00"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-amber-900 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-mono font-normal"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Penyedia Jasa
              </label>
              <input
                v-model="form.penyedia_jasa"
                type="text"
                placeholder="Nama CV / PT Pelaksana"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Nomor SPK/Kontrak
              </label>
              <input
                v-model="form.nomor_kontrak"
                type="text"
                placeholder="Contoh: 610/DPUPR-SDA/SPK/..."
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-medium"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Tanggal SPK/Kontrak <span class="text-[10px] font-semibold normal-case text-teal-600">(Date Picker)</span>
              </label>
              <input
                v-model="form.tanggal_spk"
                type="date"
                class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 text-teal-950 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-mono"
              />
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Jangka Waktu Pelaksanaan
              </label>
              <div class="relative">
                <input
                  v-model="form.jangka_waktu"
                  type="number"
                  min="0"
                  placeholder="Contoh: 90"
                  class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-3.5 pr-28 text-teal-950 placeholder-teal-600/45 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/15 focus:outline-none transition font-mono font-bold"
                />
                <span
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-teal-800 bg-cyan-50 px-2.5 py-1 rounded-lg border border-cyan-200"
                >
                  Hari Kalender
                </span>
              </div>
            </div>

            <div>
              <label
                class="block font-extrabold text-teal-900 mb-2 uppercase text-[11px] tracking-wider"
              >
                Tanggal Selesai <span class="text-[10px] font-semibold normal-case text-teal-600">(Otomatis &bull; Date Picker)</span>
              </label>
              <input
                :value="tanggalSelesai"
                type="date"
                readonly
                disabled
                class="w-full h-[50px] box-border bg-teal-50/70 border border-cyan-200 rounded-xl px-4 text-teal-800 font-mono cursor-not-allowed appearance-none"
                title="Dihitung otomatis dari Tanggal SPK + Jangka Waktu Pelaksanaan"
              />
            </div>
          </div>

          <div
            class="flex items-center justify-end space-x-4 pt-5 border-t border-cyan-100"
          >
            <button
              type="button"
              @click="router.push('/kegiatan')"
              class="px-6 py-3 bg-cyan-50/80 hover:bg-cyan-100 text-teal-900 font-bold rounded-xl transition cursor-pointer border border-cyan-200"
            >
              Batal
            </button>

            <button
              type="submit"
              :disabled="saving"
              class="relative group overflow-hidden inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 text-white font-extrabold rounded-xl border border-teal-400/50 shadow-lg shadow-teal-600/25 transition-all duration-300 cursor-pointer"
            >
              <span class="tracking-wide uppercase text-xs">
                {{
                  saving
                    ? "Memproses..."
                    : isEdit
                      ? "Update Kegiatan"
                      : "Simpan Kegiatan"
                }}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
// [Oultra29] Resolusi nama bidang dinamis dari sesi user login (contoh: "Bidang Cipta Karya Dinas Pekerjaan Umum dan Penataan Ruang")
function resolveActiveBidangOultra29() {
  try {
    const storages = [window.localStorage, window.sessionStorage];
    for (const st of storages) {
      if (!st) continue;
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        const raw = st.getItem(k);
        if (!raw) continue;
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (_) { parsed = raw; }
        const candidates = [];
        if (typeof parsed === 'string') {
          candidates.push(parsed);
        } else if (parsed && typeof parsed === 'object') {
          const stack = [parsed];
          while (stack.length) {
            const cur = stack.pop();
            if (!cur || typeof cur !== 'object') continue;
            for (const [prop, val] of Object.entries(cur)) {
              if (typeof val === 'string' && /bidang|nama|role|jabatan|unit|divisi|instansi|opd|sotk/i.test(prop)) {
                candidates.push(val);
              } else if (val && typeof val === 'object') {
                stack.push(val);
              }
            }
          }
        }
        for (const text of candidates) {
          if (typeof text !== 'string') continue;
          const m = text.match(/(?:Admin\s+)?(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[•|\-]|\s+Dinas|\s+DPUPR|$)/i);
          if (m && m[1]) {
            return m[1].trim().replace(/\s+/g, ' ');
          }
        }
      }
    }
    const domRoleEl = document.querySelector('header button, nav button, [class*="user"], [class*="profile"], [class*="role"]');
    if (domRoleEl && domRoleEl.textContent) {
      const mDom = domRoleEl.textContent.match(/Admin\s+(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[v⌄▾▼]|\s*$)/i);
      if (mDom && mDom[1]) {
        return mDom[1].trim().replace(/\s+/g, ' ');
      }
    }
  } catch (e) {}
  return 'Bidang Cipta Karya';
}

export default {
  computed: {
    activeBidangLabel() {
      return resolveActiveBidangOultra29();
    },
    activeBidangFullTitle() {
      return `${resolveActiveBidangOultra29()} Dinas Pekerjaan Umum dan Penataan Ruang`;
    }
  }
};
</script>


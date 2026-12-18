<script setup>
/**
- Halaman Utama Input Data Kegiatan & Pembayaran (Tema Segar Sumber Daya Air)
- SIPeKaK Bidang SDA DPUPR Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import { usePembayaranInputForm } from "../composables/usePembayaranInputForm";

import PembayaranInputHeader from "../components/pembayaran/PembayaranInputHeader.vue";
import PembayaranKegiatanSelector from "../components/pembayaran/PembayaranKegiatanSelector.vue";
import PembayaranFormActions from "../components/pembayaran/PembayaranFormActions.vue";

import FormPenanggungjawab from "../components/pembayaran/FormPenanggungjawab.vue";
import FormPekerjaan from "../components/pembayaran/FormPekerjaan.vue";
import FormPenyedia from "../components/pembayaran/FormPenyedia.vue";
import FormBeritaAcara from "../components/pembayaran/FormBeritaAcara.vue";

const {
  formData,
  daftarKegiatan,
  daftarSquad,
  selectedKegiatanId,
  loadingInit,
  saving,
  handlePilihKegiatan,
  handlePilihPaKpa,
  handlePilihPpk,
  handlePilihPptk,
  handlePilihBendahara,
  handlePilihPpkKeuangan,
  tarikProgresTerbaru,
  hitungDariPersen,
  handleSimpan,
  handlePrint,
  handleKembali,
  handleReset,
} = usePembayaranInputForm();
</script>

<template>
  <div class="w-full space-y-4 pb-8" data-developer-id="Oultra29">
    <!-- Header Banner Full-Bleed -->
    <PembayaranInputHeader :onKembali="handleKembali" />

    <PembayaranKegiatanSelector
      v-model="selectedKegiatanId"
      :daftarKegiatan="daftarKegiatan"
      :formData="formData"
      :pembayaranId="formData.pembayaran_id"
      :loadingInit="loadingInit"
      @change="handlePilihKegiatan"
    />

    <!-- Form Sections I - V Sejajar Grid Dalam (.sda-inner) -->
    <form
      @submit.prevent="handleSimpan"
      class="sda-inner space-y-3.5 text-xs"
    >
      <FormPenanggungjawab
        :formData="formData"
        :daftarSquad="daftarSquad"
        @pilih-pakpa="handlePilihPaKpa"
        @pilih-ppk="handlePilihPpk"
        @pilih-pptk="handlePilihPptk"
        @pilih-bendahara="handlePilihBendahara"
        @pilih-ppk-keuangan="handlePilihPpkKeuangan"
      />


      <FormPekerjaan :formData="formData" />

      <FormPenyedia :formData="formData" />

      <FormBeritaAcara :formData="formData" @hitung-persen="hitungDariPersen" @tarik-progres="tarikProgresTerbaru" />

      <PembayaranFormActions
        :saving="saving"
        @reset="handleReset"
        @batal="handleKembali"
        @print="handlePrint"
      />
    </form>
  </div>
</template>

<style scoped>
/* [Oultra29:CLEAN_views_PembayaranInputView_vue] Banner putih bersih & sembunyikan ikon tetes air */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>

<script>
import { isSuperAdminUser } from "../utils/roleBanner.js";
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
      if (isSuperAdminUser()) return "Oultra|29 Product Developer";
      return resolveActiveBidangOultra29();
    },
    activeBidangFullTitle() {
      return `${resolveActiveBidangOultra29()} Dinas Pekerjaan Umum dan Penataan Ruang`;
    }
  }
};
</script>


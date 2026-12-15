<script setup>
/**
- Halaman Utama Input Data Kegiatan & Pembayaran (Tema Segar Sumber Daya Air)
- SIPeKaK DPUPR Kabupaten Karimun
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
  <div class="font-extrabold w-full space-y-4 pb-8" data-developer-id="Oultra29">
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
      class="font-extrabold sda-inner space-y-3.5 text-xs"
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
/* === OULTRA29_PEMBAYARAN_INPUT_EXTRABOLD === */
[data-page="input-pembayaran"] h1,
[data-page="input-pembayaran"] p,
[data-page="input-pembayaran"] button,
[data-page="input-pembayaran"] span {
  font-weight: 800;
}
</style>

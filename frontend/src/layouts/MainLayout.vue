<script setup>
/**
 * Main Layout Aplikasi SIPeKaK - Tema Segar Sumber Daya Air (SDA)
 * DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { computed } from "vue";
import MainHeader from "../components/MainHeader.vue";
import MainFooter from "../components/MainFooter.vue";
import { isOultraThreatHunterUserOultra29 } from "../threat-hunter-logs/threatHunterAccessSession";

const isThreatHunter = computed(() => isOultraThreatHunterUserOultra29());
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-screen w-full flex flex-col text-slate-900 selection:bg-transparent selection:text-slate-900"
    :class="isThreatHunter ? 'bg-slate-950 text-slate-100' : ''"
  >
    <!-- Header Navigasi Utama (Disembunyikan khusus sesi Oultra Threat Hunter agar tidak ganda) -->
    <MainHeader v-if="!isThreatHunter" />

    <!-- Konten Utama Halaman (Full-Bleed Ready, Tanpa Pembatas max-w-7xl) -->
    <main
      id="main-content"
      tabindex="-1"
      class="flex-1 w-full focus:outline-none print:p-0 print:m-0"
    >
      <router-view />
    </main>

    <!-- Footer Utama (Disembunyikan saat Print Kertas F4 & saat sesi Oultra Threat Hunter) -->
    <div v-if="!isThreatHunter" class="print:hidden w-full">
      <MainFooter />
    </div>
  </div>
</template>
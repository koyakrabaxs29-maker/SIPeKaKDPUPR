<script setup>
/**
- Main Layout Aplikasi SIPeKaK - Tema Segar Sumber Daya Air (SDA)
- DPUPR Kabupaten Karimun
- Developer ID / Signature: Oultra29
 */
import MainHeader from "../components/MainHeader.vue";
import MainFooter from "../components/MainFooter.vue";
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-screen w-full flex flex-col text-slate-900 selection:bg-transparent selection:text-slate-900"
  >
    <!-- Header Navigasi Utama (Anak langsung agar sticky top-0 terkunci saat scroll) -->
    <MainHeader />

    <!-- Konten Utama Halaman (Full-Bleed Ready, Tanpa Pembatas max-w-7xl) -->
    <main
      id="main-content"
      tabindex="-1"
      class="flex-1 w-full focus:outline-none print:p-0 print:m-0"
    >
      <router-view />
    </main>

    <!-- Footer Utama (Sembunyikan saat Print Kertas F4) -->
    <div class="print:hidden w-full">
      <MainFooter />
    </div>
  </div>
</template>
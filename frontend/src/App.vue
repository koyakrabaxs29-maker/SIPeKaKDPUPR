<!--
  Root Layout & Global Accessibility Shell SIPeKaK - Tema Segar Sumber Daya Air (SDA)
  DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import AccessibilityWidget from "./components/common/AccessibilityWidget.vue";
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-screen w-full text-slate-900 selection:bg-sky-200 selection:text-slate-900"
  >
    <!-- Tautan Lompat ke Konten Utama (Muncul saat tombol Tab ditekan) -->
    <a href="#main-content" class="skip-to-content">
      Lompat ke Konten Utama
    </a>

    <!-- Halaman Aktif -->
    <router-view />

    <!-- Widget Aksesibilitas Asli (Otomatis tersembunyi saat Print F4) -->
    <AccessibilityWidget />
  </div>
</template>

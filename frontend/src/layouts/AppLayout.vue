<script setup>
import MainHeader from '../components/MainHeader.vue';
import MainFooter from '../components/MainFooter.vue';
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
    <!-- Header -->
    <MainHeader />

    <!-- Konten Halaman Utama -->
    <main class="max-w-7xl mx-auto px-6 py-8 flex-1 w-full">
      <router-view />
    </main>

    <!-- Footer -->
    <MainFooter />
  </div>
</template>
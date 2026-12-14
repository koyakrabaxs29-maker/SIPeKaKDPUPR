<script setup>
/**
- Komponen Logo Header - SIPeKaK DPUPR Karimun
- Developer ID / Signature: Oultra29
 */
import { useRouter } from "vue-router";
const router = useRouter();
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="flex items-center space-x-3 cursor-pointer group shrink-0"
    @click="router.push('/')"
  >
    <img
      src="/kabkarimun.png"
      alt="Logo DPUPR Kabupaten Karimun"
      class="w-12 h-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
    />
    <div>
      <h1 class="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-none">
        SIPeKaK <span class="text-white">&bull;</span> DPUPR
      </h1>
      <p class="text-[11px] sm:text-[12px] text-yellow-300 font-semibold leading-tight mt-1">
        Sistem Informasi Pengelolaan Kegiatan dan Keuangan
      </p>
    </div>
  </div>
</template>
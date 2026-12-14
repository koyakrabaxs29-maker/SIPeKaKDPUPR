<!--
  Unified Document Selector & Preview Banner - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Full-Bleed Ocean Teal - Aqua Cyan, Zero Navy Blue)
  Developer ID: Oultra29
-->
<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white border-y border-cyan-300/40 shadow-[0_14px_36px_rgba(13,148,136,0.22)] flex flex-col"
  >
    <!-- Pendar Cahaya Aqua & Sunlit Gold -->
    <div class="absolute inset-0 pointer-events-none z-0">
      <div
        class="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-amber-300/20 blur-3xl"
      ></div>
      <div
        class="absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-emerald-300/20 blur-3xl"
      ></div>
    </div>

    <!-- Tekstur Garis Kontur Gelombang Air Bidang SDA -->
    <svg
      class="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-[0.14]"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      viewBox="0 0 1200 320"
    >
      <path
        d="M0,210 C220,165 380,260 620,215 C850,172 1020,245 1200,195 L1200,320 L0,320 Z"
        fill="#FFFFFF"
        fill-opacity="0.35"
      />
      <path
        d="M0,250 C260,290 460,205 720,250 C940,285 1080,225 1200,255 L1200,320 L0,320 Z"
        fill="#FDE68A"
        fill-opacity="0.35"
      />
    </svg>

    <!-- Pantulan Garis Cahaya Atas -->
    <div
      class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none z-20"
    ></div>

    <!-- 8 Grid Card -->
    <div class="sda-inner relative z-10 py-4 sm:py-5">
      <DokumenGridBanner
        :dokumenList="dokumenList"
        :activeDocId="activeDocId"
        @update:activeDocId="$emit('update:activeDocId', $event)"
      />
    </div>

    <!-- Garis Pemisah -->
    <div
      class="relative z-10 h-px w-full bg-gradient-to-r from-transparent via-white/35 to-transparent"
    ></div>

    <!-- Header Kontrol Preview -->
    <div class="relative z-10 bg-teal-900/25 backdrop-blur-md">
      <div
        class="sda-inner py-3.5 sm:py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5"
      >
        <slot name="preview"></slot>
      </div>
    </div>
  </section>
</template>

<script setup>
import DokumenGridBanner from "./DokumenGridBanner.vue";

defineProps({
  dokumenList: {
    type: Array,
    default: () => [],
  },
  activeDocId: {
    type: [String, Number],
    default: "",
  },
});

defineEmits(["update:activeDocId"]);
</script>

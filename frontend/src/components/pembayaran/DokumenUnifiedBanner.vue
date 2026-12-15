<!--
  Unified Document Selector & Preview Banner - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Full-Bleed Ocean Teal - Aqua Cyan, Zero Navy Blue)
  Developer ID: Oultra29
-->
<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed print:hidden relative overflow-hidden bg-white from-white via-white to-slate-700 text-slate-900 border-y border-blue-300/35 shadow-[0_14px_36px_rgba(30,58,138,0.24)] flex flex-col"
  >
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
      class="relative z-10 h-px w-full bg-white from-transparent via-white/35 to-transparent"
    ></div>

    <!-- Header Kontrol Preview -->
    <div class="relative z-10 bg-white/25 backdrop-blur-md">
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

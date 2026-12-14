<!--
  Grid Pemilih 10 Dokumen Administrasi & Berita Acara - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue) - Compact & Uniform Grid
  Developer ID / Signature: Oultra29
-->
<script setup>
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

const emit = defineEmits(["update:activeDocId"]);

const isAktif = (doc, activeId) => {
  return String(doc?.id ?? "") === String(activeId ?? "");
};
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="w-full grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-1.5"
  >
    <button
      v-for="(doc, index) in dokumenList"
      :key="doc.id ?? index"
      type="button"
      @click="emit('update:activeDocId', doc.id)"
      :aria-pressed="isAktif(doc, activeDocId)"
      :title="`${doc.title || doc.nama || doc.id}${doc.description ? ' — ' + doc.description : ''}`"
      :class="[
        'group relative flex flex-col justify-between text-left rounded-lg px-2 py-1.5 border transition-all duration-200 cursor-pointer h-[52px] w-full overflow-hidden',
        isAktif(doc, activeDocId)
          ? 'bg-white text-teal-950 border-amber-300 ring-2 ring-amber-300/75 shadow-[0_6px_14px_rgba(13,148,136,0.25)]'
          : 'bg-white/15 hover:bg-white/25 text-white border-white/25 hover:border-white/50 backdrop-blur-md',
      ]"
    >
      <div class="flex items-center justify-between gap-1 w-full">
        <span
          :class="[
            'px-1.5 py-[1px] rounded text-[8.5px] font-mono font-extrabold uppercase tracking-wider truncate',
            isAktif(doc, activeDocId)
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white'
              : 'bg-teal-900/35 text-cyan-100 border border-white/20',
          ]"
        >
          {{ String(index + 1).padStart(2, "0") }} &bull; {{ doc.kode || doc.id }}
        </span>

        <span
          v-if="doc.kondisional"
          :class="[
            'px-1 py-[1px] rounded text-[7.5px] font-extrabold uppercase tracking-tight shrink-0',
            isAktif(doc, activeDocId)
              ? 'bg-amber-100 text-amber-800 border border-amber-300'
              : 'bg-amber-300/20 text-amber-200 border border-amber-200/40',
          ]"
        >
          Kondisional
        </span>
        <span
          v-else-if="isAktif(doc, activeDocId)"
          class="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)] shrink-0"
        ></span>
      </div>

      <div class="w-full min-w-0">
        <div
          :class="[
            'text-[10px] font-extrabold leading-tight truncate',
            isAktif(doc, activeDocId) ? 'text-teal-950' : 'text-white',
          ]"
        >
          {{ doc.title || doc.nama || doc.id }}
        </div>
        <div
          v-if="doc.description"
          :class="[
            'text-[8.5px] leading-tight truncate font-medium mt-[1px]',
            isAktif(doc, activeDocId) ? 'text-teal-700/85' : 'text-cyan-100/80',
          ]"
        >
          {{ doc.description }}
        </div>
      </div>
    </button>
  </div>
</template>

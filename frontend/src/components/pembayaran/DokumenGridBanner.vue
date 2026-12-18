<!--
  Grid Pemilih 10 Dokumen Administrasi & Berita Acara - SIPeKaK DPUPR Karimun
  Tema Putih Polos (#FFFFFF) dengan Border Biru PUPR (#1D4ED8) & Aksen Gold Aktif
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
    class="w-full grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5 gap-1.5 bg-white"
  >
    <button
      v-for="(doc, index) in dokumenList"
      :key="doc.id ?? index"
      type="button"
      @click="emit('update:activeDocId', doc.id)"
      :aria-pressed="isAktif(doc, activeDocId)"
      :title="`${doc.title || doc.nama || doc.id}${doc.description ? ' — ' + doc.description : ''}`"
      :class="[
        'group relative flex flex-col justify-between text-left rounded-lg px-2 py-1.5 border transition-all duration-150 cursor-pointer h-[52px] w-full overflow-hidden bg-white shadow-none',
        isAktif(doc, activeDocId)
          ? 'text-slate-900 border-amber-500 ring-2 ring-amber-400/70'
          : 'text-slate-900 border-[#1D4ED8]/35 hover:border-[#1D4ED8]',
      ]"
    >
      <div
        class="flex items-center justify-between gap-1 w-full bg-transparent"
      >
        <span
          :class="[
            'px-1.5 py-[1px] rounded text-[8.5px] font-mono font-extrabold uppercase tracking-wider truncate',
            isAktif(doc, activeDocId)
              ? 'bg-amber-50 text-amber-900 border border-amber-400'
              : 'bg-blue-50 text-[#1D4ED8] border border-[#1D4ED8]/25',
          ]"
        >
          {{ String(index + 1).padStart(2, "0") }} &bull;
          {{ doc.kode || doc.id }}
        </span>

        <span
          v-if="doc.kondisional"
          :class="[
            'px-1 py-[1px] rounded text-[7.5px] font-extrabold uppercase tracking-tight shrink-0',
            isAktif(doc, activeDocId)
              ? 'bg-amber-50 text-amber-900 border border-amber-400'
              : 'bg-slate-50 text-slate-700 border border-slate-300',
          ]"
        >
          Kondisional
        </span>
        <span
          v-else-if="isAktif(doc, activeDocId)"
          class="w-2 h-2 rounded-full bg-amber-500 shrink-0"
        ></span>
      </div>

      <div class="w-full min-w-0 bg-transparent">
        <div
          class="text-[10px] font-extrabold leading-tight truncate text-slate-900"
        >
          {{ doc.title || doc.nama || doc.id }}
        </div>
        <div
          v-if="doc.description"
          :class="[
            'text-[8.5px] leading-tight truncate font-medium mt-[1px]',
            isAktif(doc, activeDocId) ? 'text-[#1D4ED8]' : 'text-slate-700',
          ]"
        >
          {{ doc.description }}
        </div>
      </div>
    </button>
  </div>
</template>

<script setup>
import { isSuperAdminUser } from "../utils/roleBanner.js";
const isSuperAdminBanner = isSuperAdminUser();
/**
 * Wrapper Rekapitulasi Kegiatan OPD - DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import KegiatanExcelUploadModal from "../components/kegiatan/KegiatanExcelUploadModal.vue";

const route = useRoute();
const router = useRouter();

const refreshKey = ref(0);
const showUploadModal = ref(false);

const activeTab = computed(() => {
  if (route.path.includes("/kegiatan/pengawasan")) return "pengawasan";
  if (route.path.includes("/kegiatan/konstruksi")) return "konstruksi";
  return "perencanaan";
});

const navigateTab = (tab) => {
  if (tab === "perencanaan") router.push("/kegiatan");
  if (tab === "pengawasan") router.push("/kegiatan/pengawasan");
  if (tab === "konstruksi") router.push("/kegiatan/konstruksi");
};

const handleTambahKegiatan = () => {
  // Developer ID: Oultra29 — Arahkan ke form tambah kegiatan mandiri sesuai tab aktif
  const kategoriMap = {
    perencanaan: "Perencanaan",
    pengawasan: "Pengawasan",
    konstruksi: "Konstruksi",
  };
  const kategori = kategoriMap[activeTab.value] || "Perencanaan";
  router.push({ path: "/kegiatan/tambah", query: { kategori } });
};

const handleImported = () => {
  refreshKey.value += 1;
};
</script>

<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pt-[0.5cm] pb-12">
    <!-- Banner Utama -->
    <section
      class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient- text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 bg-white text-slate-900 border-b border-slate-200"
    >
      <div
        class="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none"
      ></div>
      <div
        class="absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none"
      ></div>
      <span
        class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
      ></span>

      <div
        class="sda-inner relative z-10 min-h-[168px] py-7 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
      >
        <div class="flex items-start gap-4 max-w-3xl">
          <div class="space-y-2">
            <h2
              class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight drop-shadow-sm"
            >
              Rekapitulasi Kegiatan
            </h2>
            <p
              class="text-md sm:text-base text-slate-900 font-medium leading-relaxed"
            >
              <template v-if="isSuperAdminBanner">Oultra|29 Product Developer</template>
            <template v-else>Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun</template>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            @click="showUploadModal = true"
            class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-white text-slate-900 text-xs font-extrabold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
          >
            <div
              class="w-6 h-6 rounded-lg bg-white/10 border border-white/10 text-slate-900 font-bold flex items-center justify-center transition-all duration-300 group-hover:rotate-90 shadow-sm"
            >
              <svg
                class="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.8"
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <span class="font-extrabold">Input Kegiatan</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Navigasi Tab -->
    <div class="sda-inner">
      <div
        class="relative p-1.5 bg-white/95 backdrop-blur-xl rounded-2xl border border-cyan-200/90 shadow-[0_8px_24px_rgba(6,182,212,0.08)] flex flex-wrap sm:flex-nowrap gap-1.5"
      >
        <button
          type="button"
          @click="navigateTab('perencanaan')"
          :class="[
            'relative group flex-1 inline-flex items-center justify-center space-x-2.5 px-6 py-2.5 rounded-xl text-xs font-normal tracking-wide uppercase transition-all duration-300 cursor-pointer select-none active:scale-[0.98]',
            activeTab === 'perencanaan'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border border-teal-500 shadow-sm'
              : 'text-teal-800 hover:text-teal-950 hover:bg-cyan-50/80 border border-transparent',
          ]"
        >
          <span class="font-bold tracking-wide">Perencanaan</span>
        </button>

        <button
          type="button"
          @click="navigateTab('pengawasan')"
          :class="[
            'relative group flex-1 inline-flex items-center justify-center space-x-2.5 px-6 py-2.5 rounded-xl text-xs font-normal tracking-wide uppercase transition-all duration-300 cursor-pointer select-none active:scale-[0.98]',
            activeTab === 'pengawasan'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border border-teal-500 shadow-sm'
              : 'text-teal-800 hover:text-teal-950 hover:bg-cyan-50/80 border border-transparent',
          ]"
        >
          <span class="font-bold tracking-wide">Pengawasan</span>
        </button>

        <button
          type="button"
          @click="navigateTab('konstruksi')"
          :class="[
            'relative group flex-1 inline-flex items-center justify-center space-x-2.5 px-6 py-2.5 rounded-xl text-xs font-normal tracking-wide uppercase transition-all duration-300 cursor-pointer select-none active:scale-[0.98]',
            activeTab === 'konstruksi'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border border-teal-500 shadow-sm'
              : 'text-teal-800 hover:text-teal-950 hover:bg-cyan-50/80 border border-transparent',
          ]"
        >
          <span class="font-bold tracking-wide">Konstruksi</span>
        </button>
      </div>
    </div>

    <!-- Render Sub-View -->
    <router-view :key="refreshKey" @open-upload="showUploadModal = true" />

    <!-- Modal Unggah Excel -->
    <KegiatanExcelUploadModal
      v-model="showUploadModal"
      :default-kategori="activeTab"
      @imported="handleImported"
    />
  </div>
</template>

<style scoped>
/* [Oultra29:CLEAN_views_KegiatanWrapperView_vue] Banner putih bersih & sembunyikan ikon tetes air */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>

<!--
  Hero Banner & Kartu Statistik Kaca Aqua - Dashboard Beranda SIPeKaK
  DPUPR Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { formatRupiahDashboard } from "../../utils/dashboardHelper";

defineProps({
  loading: { type: Boolean, default: true },
  summary: { type: Object, required: true },
});
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed -mt-[67px] pt-[67px] relative text-slate-900 shadow-[0_14px_34px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 overflow-hidden group bg-white border border-slate-200"
  >
    <!-- Oultra29: Sketsa teknik sipil full frame di atas latar putih bersih -->
    <img
      src="../../assets/sketsipil.jpg"
      alt=""
      aria-hidden="true"
      class="pointer-events-none select-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-15 grayscale"
    />

    <div
      aria-hidden="true"
      class="pointer-events-none select-none absolute inset-0 z-[1] h-full w-full relative z-10"
    ></div>
    <div class="absolute inset-0 pointer-events-none relative z-10"></div>

    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div class="absolute -top-24 -right-16 w-80 h-80 rounded-full blur-3xl">
        <svg
          class="h-5 w-5 text-blue-700"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
          />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      </div>
      <div class="absolute -bottom-24 -left-16 w-96 h-96 rounded-full blur-3xl">
        <svg
          class="h-5 w-5 text-emerald-700"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      </div>
    </div>

    <div class="sda-inner relative z-10 py-10 sm:py-12"></div>

    <div
      class="absolute inset-0 pointer-events-none overflow-hidden opacity-25"
    ></div>

    <div
      class="absolute -right-16 -bottom-16 w-96 h-96 rounded-full blur-3xl pointer-events-none group-hover: transition-all duration-700"
    >
      <svg
        class="h-5 w-5 text-amber-700"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    </div>
    <div
      class="absolute -left-12 -top-12 w-64 h-64 rounded-full blur-2xl pointer-events-none"
    >
      <svg
        class="h-5 w-5 text-slate-800"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
        <path d="M22 12A10 10 0 0 0 12 2v10z" />
      </svg>
    </div>

    <div
      class="absolute right-8 top-1/3 -translate-y-1/2 opacity-20 pointer-events-none hidden lg:block transform group-hover:rotate-6 transition-transform duration-700"
    ></div>

    <div class="sda-inner relative z-10 py-8 sm:py-10 space-y-7">
      <div class="max-w-3xl space-y-2">
        <div class="flex items-center gap-5 mb-3">
          <img
            src="/puprkarimun.png?v=3"
            alt="Logo DPUPR Kabupaten Karimun"
            class="h-14 sm:h-16 w-auto object-contain [filter:drop-shadow(0.5px_0_0_#fff)_drop-shadow(-0.5px_0_0_#fff)_drop-shadow(0_0.5px_0_#fff)_drop-shadow(0_-0.5px_0_#fff)]"
          /><img
            src="/harmoni_tagline_clean.png?v=3"
            alt="Tagline Melaju Dalam Harmoni"
            class="h-12 sm:h-14 w-auto object-contain [filter:drop-shadow(0.5px_0_0_#fff)_drop-shadow(-0.5px_0_0_#fff)_drop-shadow(0_0.5px_0_#fff)_drop-shadow(0_-0.5px_0_#fff)]"
          />
        </div>
        <h2
          class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-black leading-snug drop-shadow-sm tracking-tight"
        >
          Sistem Informasi Pengelolaan Kegiatan dan Keuangan
        </h2>
        <p
          class="text-sm sm:text-base md:text-lg text-slate-800 font-medium leading-relaxed"
        >
          Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
        </p>
      </div>

      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
      >
        <div
          class="relative overflow-hidden group/card bg-white/95 hover:bg-white/95 backdrop-blur-xl p-5 rounded-2xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none"
          >
            <svg
              class="h-5 w-5 text-blue-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
              />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 12h6" />
              <path d="M9 16h6" />
            </svg>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-blue-800 uppercase tracking-wider"
              >Total Kegiatan</span
            >
            <div
              class="w-9 h-9 rounded-xl border border-amber-200/45 flex items-center justify-center text-slate-800"
            >
              <svg
                class="h-5 w-5 text-emerald-700"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
            </div>
          </div>
          <div
            class="text-3xl font-extrabold text-slate-900 flex items-baseline gap-1.5 font-mono"
          >
            <span>{{ loading ? "..." : summary.totalKegiatan }}</span>
            <span class="text-xs font-bold text-slate-800 uppercase font-sans"
              >Paket</span
            >
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/95 hover:bg-white/95 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none"
          >
            <svg
              class="h-5 w-5 text-amber-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-slate-800 uppercase tracking-wider"
              >Pagu Anggaran</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-white/95 border border-white/35 flex items-center justify-center text-slate-900"
            >
              <svg
                class="h-5 w-5 text-slate-800"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
            </div>
          </div>
          <div
            class="text-xl font-extrabold text-slate-800 font-mono tracking-tight truncate"
          >
            {{ loading ? "..." : formatRupiahDashboard(summary.totalAnggaran) }}
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/95 hover:bg-white/95 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none"
          >
            <svg
              class="h-5 w-5 text-blue-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
              />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 12h6" />
              <path d="M9 16h6" />
            </svg>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-slate-800 uppercase tracking-wider"
              >Total Realisasi Keuangan</span
            >
            <div
              class="w-9 h-9 rounded-xl border border-emerald-200/45 flex items-center justify-center"
            >
              <svg
                class="h-5 w-5 text-emerald-700"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
            </div>
          </div>
          <div class="text-xl font-extrabold font-mono tracking-tight truncate">
            {{
              loading
                ? "..."
                : formatRupiahDashboard(summary.totalRealisasiKeuanganRp)
            }}
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/95 hover:bg-white/95 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 bg-sky-200/25 rounded-full blur-2xl pointer-events-none"
          >
            <svg
              class="h-5 w-5 text-amber-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-extrabold uppercase tracking-wider"
              >Realisasi Keuangan</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-sky-200/25 border border-sky-100/45 flex items-center justify-center text-slate-900"
            >
              <svg
                class="h-5 w-5 text-slate-800"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
            </div>
          </div>
          <div
            class="text-3xl font-extrabold text-slate-900 font-mono tracking-tight"
          >
            {{ loading ? "..." : summary.progresKeuanganAvg
            }}<span class="text-lg font-bold ml-0.5">%</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped>
/* Oultra29: Bersihkan border tipis baris label grid card & pertahankan border kotak ikon kecil */
:deep(.hero-banner) p,
:deep([class*="banner"]) p,
:deep(.hero-banner) [class*="subtitle"],
:deep([class*="banner"]) [class*="subtitle"] {
  color: #1e293b !important;
  font-weight: 600;
}

:deep([class*="grid"] > div),
:deep([class*="grid"] > a) {
  background-color: #ffffff;
  border-width: 1px;
  border-top-width: 4px;
  border-radius: 0.75rem;
  box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.08);
}

:deep([class*="grid"] > :nth-child(1)) {
  border-color: #bfdbfe;
  border-top-color: #2563eb;
}
:deep([class*="grid"] > :nth-child(2)) {
  border-color: #a7f3d0;
  border-top-color: #059669;
}
:deep([class*="grid"] > :nth-child(3)) {
  border-color: #fde68a;
  border-top-color: #d97706;
}
:deep([class*="grid"] > :nth-child(4)) {
  border-color: #c7d2fe;
  border-top-color: #4f46e5;
}

/* Hapus border kotak pada baris atas (header label + icon) di dalam card */
:deep([class*="grid"] > div > div:first-child:has(span)) {
  border: none !important;
  background-color: transparent !important;
  box-shadow: none !important;
}

/* Pertahankan border kotak ikon kecil di kanan atas */
:deep([class*="grid"] > :nth-child(1) > div > div:has(svg)) {
  background-color: #eff6ff !important;
  border: 1.5px solid #93c5fd !important;
  color: #1d4ed8 !important;
}
:deep([class*="grid"] > :nth-child(2) > div > div:has(svg)) {
  background-color: #ecfdf5 !important;
  border: 1.5px solid #6ee7b7 !important;
  color: #047857 !important;
}
:deep([class*="grid"] > :nth-child(3) > div > div:has(svg)) {
  background-color: #fffbeb !important;
  border: 1.5px solid #fcd34d !important;
  color: #b45309 !important;
}
:deep([class*="grid"] > :nth-child(4) > div > div:has(svg)) {
  background-color: #eef2ff !important;
  border: 1.5px solid #a5b4fc !important;
  color: #4338ca !important;
}
</style>

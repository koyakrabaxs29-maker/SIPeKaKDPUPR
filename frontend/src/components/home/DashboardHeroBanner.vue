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
    class="sda-full-bleed -mt-[67px] pt-[67px] relative bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white shadow-[0_14px_34px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 overflow-hidden group"
  >
    <div
      class="absolute inset-0 bg-gradient-to-r from-teal-900/85 via-cyan-800/75 to-sky-700/70 pointer-events-none"
    ></div>

    <div class="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        class="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-amber-300/20 blur-3xl"
      ></div>
      <div
        class="absolute -bottom-24 -left-16 w-96 h-96 rounded-full bg-cyan-300/20 blur-3xl"
      ></div>
    </div>

    <div class="sda-inner relative z-10 py-10 sm:py-12"></div>

    <div
      class="absolute inset-0 pointer-events-none overflow-hidden opacity-25"
    >
      <svg
        class="absolute -bottom-6 -left-10 w-[120%] text-cyan-200 transition-all duration-1000 transform group-hover:translate-x-2 group-hover:scale-105"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 C150,90 350,-40 500,50 C650,140 900,10 1200,40 L1200,120 L0,120 Z"
          fill="currentColor"
        ></path>
      </svg>
      <svg
        class="absolute -bottom-10 -right-10 w-[130%] text-emerald-200 opacity-60 transition-all duration-1000 transform group-hover:-translate-x-3"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,50 C200,-20 400,80 700,20 C900,-30 1100,60 1200,30 L1200,120 L0,120 Z"
          fill="currentColor"
        ></path>
      </svg>
    </div>

    <div
      class="absolute -right-16 -bottom-16 w-96 h-96 bg-cyan-300/20 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-300/30 transition-all duration-700"
    ></div>
    <div
      class="absolute -left-12 -top-12 w-64 h-64 bg-amber-300/20 rounded-full blur-2xl pointer-events-none"
    ></div>

    <div
      class="absolute right-8 top-1/3 -translate-y-1/2 opacity-20 pointer-events-none hidden lg:block transform group-hover:rotate-6 transition-transform duration-700"
    >
      <svg
        class="w-56 h-56 text-amber-200"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="0.8"
          d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"
        ></path>
      </svg>
    </div>

    <div class="sda-inner relative z-10 py-8 sm:py-10 space-y-7">
      <div class="max-w-3xl space-y-2"><div class="flex items-center gap-5 mb-3"><img src="/puprkarimun.png?v=3" alt="Logo DPUPR Kabupaten Karimun" class="h-14 sm:h-16 w-auto object-contain [filter:drop-shadow(0.5px_0_0_#fff)_drop-shadow(-0.5px_0_0_#fff)_drop-shadow(0_0.5px_0_#fff)_drop-shadow(0_-0.5px_0_#fff)]" /><img src="/harmoni_tagline_clean.png?v=3" alt="Tagline Melaju Dalam Harmoni" class="h-12 sm:h-14 w-auto object-contain [filter:drop-shadow(0.5px_0_0_#fff)_drop-shadow(-0.5px_0_0_#fff)_drop-shadow(0_0.5px_0_#fff)_drop-shadow(0_-0.5px_0_#fff)]" /></div><h2
          class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-snug drop-shadow-sm tracking-tight"
        >
          Sistem Informasi Pengelolaan Kegiatan dan Keuangan
        </h2>
        <p
          class="text-sm sm:text-base md:text-lg text-cyan-50/95 font-medium leading-relaxed"
        >
          DPUPR Kabupaten Karimun
          Kabupaten Karimun
        </p>
      </div>

      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
      >
        <div
          class="relative overflow-hidden group/card bg-white/15 hover:bg-white/20 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-300/20 rounded-full blur-2xl pointer-events-none"
          ></div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-cyan-50 uppercase tracking-wider"
              >Total Paket Kegiatan</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-amber-300/25 border border-amber-200/45 flex items-center justify-center text-amber-200"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.2"
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                ></path>
              </svg>
            </div>
          </div>
          <div
            class="text-3xl font-extrabold text-white flex items-baseline gap-1.5 font-mono"
          >
            <span>{{ loading ? "..." : summary.totalKegiatan }}</span>
            <span class="text-xs font-bold text-amber-200 uppercase font-sans"
              >Paket</span
            >
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/15 hover:bg-white/20 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 bg-cyan-200/25 rounded-full blur-2xl pointer-events-none"
          ></div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-cyan-50 uppercase tracking-wider"
              >Pagu Anggaran</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-white/20 border border-white/35 flex items-center justify-center text-white"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
          </div>
          <div
            class="text-xl font-extrabold text-amber-200 font-mono tracking-tight truncate"
          >
            {{ loading ? "..." : formatRupiahDashboard(summary.totalAnggaran) }}
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/15 hover:bg-white/20 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-300/25 rounded-full blur-2xl pointer-events-none"
          ></div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-cyan-50 uppercase tracking-wider"
              >Total Realisasi Keuangan</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-emerald-300/25 border border-emerald-200/45 flex items-center justify-center text-emerald-100"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.2"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                ></path>
              </svg>
            </div>
          </div>
          <div
            class="text-xl font-extrabold text-emerald-200 font-mono tracking-tight truncate"
          >
            {{ loading ? "..." : formatRupiahDashboard(summary.totalRealisasiKeuanganRp) }}
          </div>
        </div>

        <div
          class="relative overflow-hidden group/card bg-white/15 hover:bg-white/20 backdrop-blur-xl p-5 rounded-2xl border border-white/30 hover:border-white/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4),0_8px_24px_rgba(13,148,136,0.2)] transition-all duration-300 hover:-translate-y-0.5"
        >
          <div
            class="absolute -right-6 -bottom-6 w-24 h-24 bg-sky-200/25 rounded-full blur-2xl pointer-events-none"
          ></div>
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-extrabold text-cyan-50 uppercase tracking-wider"
              >Realisasi Keuangan</span
            >
            <div
              class="w-9 h-9 rounded-xl bg-sky-200/25 border border-sky-100/45 flex items-center justify-center text-white"
            >
              <svg
                class="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
          </div>
          <div
            class="text-3xl font-extrabold text-white font-mono tracking-tight"
          >
            {{ loading ? "..." : summary.progresKeuanganAvg
            }}<span class="text-lg font-bold ml-0.5">%</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
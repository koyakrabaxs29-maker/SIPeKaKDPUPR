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
    class="flex items-center space-x-3 cursor-pointer group shrink-0 relative overflow-hidden"
    @click="router.push('/')"
  >
<!-- Oultra29: Ornamen sketch arsitektural & garis tipis latar belakang banner dashboard -->
<svg
  aria-hidden="true"
  class="pointer-events-none select-none absolute inset-0 h-full w-full text-slate-900"
  viewBox="0 0 1440 360"
  fill="none"
  preserveAspectRatio="xMidYMid slice"
>
  <g stroke="currentColor" stroke-opacity="0.06" stroke-width="1.25">
    <path d="M980 28 H1390 V310 H980 Z" stroke-dasharray="6 6" />
    <path d="M1025 72 H1345 V266 H1025 Z" />
    <path d="M1025 145 L1185 68 L1345 145" />
    <path d="M1110 266 V185 H1165 V266" />
    <path d="M1210 266 V155 H1275 V266" />
    <circle cx="1265" cy="92" r="24" stroke-dasharray="4 4" />
  </g>
  <g stroke="#2563eb" stroke-opacity="0.11" stroke-width="1.5">
    <path d="M60 318 C260 295, 470 335, 690 302" stroke-linecap="round" />
    <path d="M760 44 C920 26, 1110 56, 1380 34" stroke-linecap="round" stroke-dasharray="5 7" />
  </g>
  <g stroke="#f59e0b" stroke-opacity="0.14" stroke-width="1.5">
    <path d="M1355 112 L1375 123.5 L1375 146.5 L1355 158 L1335 146.5 L1335 123.5 Z" />
  </g>
  <g fill="#10b981" fill-opacity="0.14">
    <circle cx="945" cy="68" r="2.5" />
    <circle cx="962" cy="68" r="2.5" />
    <circle cx="979" cy="68" r="2.5" />
    <circle cx="1398" cy="295" r="3" />
  </g>
</svg>
    <img
      src="/kabkarimun.png"
      alt="Logo DPUPR Kabupaten Karimun"
      class="w-12 h-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
    />
    <div>
      <h1 class="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight leading-none">
        SIPeKaK <span class="text-slate-900">&bull;</span> DPUPR
      </h1>
      <p class="text-[11px] sm:text-[12px] text-slate-800 font-semibold leading-tight mt-1">
        Sistem Informasi Pengelolaan Kegiatan dan Keuangan
      </p>
    </div>
  </div>
</template>
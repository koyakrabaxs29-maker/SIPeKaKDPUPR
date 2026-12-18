<!-- [Oultra29] Pola Jalur Kaki Chip + Running Light Masuk ke Chip + Kecepatan Dinamis -->
<script setup>
import { computed } from "vue";

const props = defineProps({
  activeUsersCount: {
    type: Number,
    default: 1,
  },
  logsCount: {
    type: Number,
    default: 0,
  },
});

// [Oultra29] Semakin banyak user/aktivitas, semakin cepat durasi running light (0.55s - 3.2s)
const loadIntensity = computed(() => {
  const users = Math.max(0, Number(props.activeUsersCount) || 0);
  const logs = Math.max(0, Number(props.logsCount) || 0);
  const rawScore = users * 14 + Math.min(logs, 40) * 1.5;
  return Math.min(100, Math.max(0, rawScore));
});

const runningDurationSec = computed(() => {
  const ratio = loadIntensity.value / 100;
  const dur = 3.2 - ratio * 2.65;
  return Number(Math.max(0.55, dur).toFixed(2));
});

// [Oultra29] Jalur disusun mengikuti kaki chip (atas, kanan, bawah, kiri) lalu menyebar keluar
const chipTraces = [
  // Kaki Atas (pin 466, 488, 512, 534 -> menyebar ke kiri-atas, tengah-atas, kanan-atas)
  { id: "t-up-1", d: "M 466 432 L 466 355 L 235 125 L 110 40", color: "#34d399", delay: "0s" },
  { id: "t-up-2", d: "M 488 432 L 488 310 L 385 170 L 350 35", color: "#22d3ee", delay: "-0.35s" },
  { id: "t-up-3", d: "M 512 432 L 512 310 L 615 170 L 665 35", color: "#22d3ee", delay: "-0.7s" },
  { id: "t-up-4", d: "M 534 432 L 534 355 L 775 125 L 910 45", color: "#34d399", delay: "-1.05s" },

  // Kaki Kanan (pin 466, 488, 512, 534 -> menyebar ke kanan atas, tengah, bawah)
  { id: "t-rt-1", d: "M 568 466 L 675 466 L 820 335 L 965 295", color: "#22d3ee", delay: "-0.2s" },
  { id: "t-rt-2", d: "M 568 488 L 740 488 L 970 475", color: "#34d399", delay: "-0.55s" },
  { id: "t-rt-3", d: "M 568 512 L 755 512 L 975 545", color: "#fb7185", delay: "-0.9s" },
  { id: "t-rt-4", d: "M 568 534 L 680 534 L 835 675 L 965 735", color: "#22d3ee", delay: "-1.25s" },

  // Kaki Bawah (pin 466, 488, 512, 534 -> menyebar ke bawah kiri, tengah, kanan)
  { id: "t-dn-1", d: "M 466 568 L 466 665 L 250 860 L 130 955", color: "#34d399", delay: "-0.25s" },
  { id: "t-dn-2", d: "M 488 568 L 488 730 L 420 865 L 390 970", color: "#22d3ee", delay: "-0.6s" },
  { id: "t-dn-3", d: "M 512 568 L 512 730 L 585 865 L 620 970", color: "#fb7185", delay: "-0.95s" },
  { id: "t-dn-4", d: "M 534 568 L 534 665 L 760 860 L 895 955", color: "#34d399", delay: "-1.3s" },

  // Kaki Kiri (pin 466, 488, 512, 534 -> menyebar ke kiri atas, tengah, bawah)
  { id: "t-lf-1", d: "M 432 466 L 325 466 L 180 340 L 35 305", color: "#22d3ee", delay: "-0.15s" },
  { id: "t-lf-2", d: "M 432 488 L 255 488 L 30 472", color: "#34d399", delay: "-0.5s" },
  { id: "t-lf-3", d: "M 432 512 L 245 512 L 25 548", color: "#fb7185", delay: "-0.85s" },
  { id: "t-lf-4", d: "M 432 534 L 320 534 L 165 680 L 35 745", color: "#22d3ee", delay: "-1.2s" },
];

const chipPins = [466, 488, 512, 534];
</script>

<template>
  <div
    aria-hidden="true"
    class="th-nexus-layer no-print pointer-events-none select-none fixed inset-0 z-0 overflow-hidden flex items-center justify-center"
    :style="{ '--th-running-speed': runningDurationSec + 's' }"
  >
    <svg
      viewBox="0 0 1000 1000"
      class="w-[min(124vw,124vh)] h-[min(124vw,124vh)] opacity-85"
      fill="none"
    >
      <defs>
        <radialGradient id="oultraChipCoreGlow29" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.32" />
          <stop offset="60%" stop-color="#06b6d4" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#020611" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Lingkaran Schema Halus di Sekitar Chip -->
      <circle cx="500" cy="500" r="430" stroke="rgba(16,185,129,0.12)" stroke-width="1" stroke-dasharray="6 8" />
      <circle cx="500" cy="500" r="290" stroke="rgba(34,211,238,0.14)" stroke-width="1" />
      <rect x="405" y="405" width="190" height="190" rx="26" fill="url(#oultraChipCoreGlow29)" />

      <!-- Jalur Kaki Chip + Running Light Bergerak Masuk ke Chip -->
      <g v-for="trace in chipTraces" :key="trace.id">
        <!-- Jalur dasar -->
        <path
          :d="trace.d"
          pathLength="100"
          stroke="rgba(148,163,184,0.22)"
          stroke-width="1.3"
          stroke-linejoin="round"
        />

        <!-- Running light bergerak dari ujung luar menuju kaki chip (dashoffset 100 -> 0) -->
        <path
          :d="trace.d"
          pathLength="100"
          :stroke="trace.color"
          stroke-width="3.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-dasharray="16 84"
          class="th-running-light-inward"
          :style="{ animationDelay: trace.delay }"
        />
      </g>

      <!-- Pin Kaki Chip & Kotak Chip Tengah (500, 500) -->
      <g class="th-chip-unit">
        <g v-for="pin in chipPins" :key="'top-' + pin">
          <line :x1="pin" y1="432" :x2="pin" y2="448" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" />
          <line :x1="pin" y1="552" :x2="pin" y2="568" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" />
        </g>
        <g v-for="pin in chipPins" :key="'side-' + pin">
          <line x1="432" :y1="pin" x2="448" :y2="pin" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round" />
          <line x1="552" :y1="pin" x2="568" :y2="pin" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round" />
        </g>

        <rect
          x="448"
          y="448"
          width="104"
          height="104"
          rx="10"
          fill="#04101d"
          stroke="#34d399"
          stroke-width="2.5"
        />
        <rect
          x="466"
          y="466"
          width="68"
          height="68"
          rx="6"
          fill="#07192b"
          stroke="rgba(34,211,238,0.7)"
          stroke-width="1.35"
        />
        <path
          d="M482 484 H518 M482 500 H492 L498 492 H518 M482 516 H504 L510 508 H518"
          stroke="#34d399"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="500" cy="500" r="5" fill="#22d3ee" />
      </g>

      <text
        x="500"
        y="592"
        text-anchor="middle"
        fill="#6ee7b7"
        font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        font-size="11.5"
        font-weight="700"
        letter-spacing="2.5"
        opacity="0.9"
      >
        OULTRA // CHIP 29 • {{ runningDurationSec }}s
      </text>
    </svg>
  </div>
</template>

<style scoped>
/* [Oultra29] Running light bergerak masuk ke arah chip; kecepatan mengikuti --th-running-speed */
.th-running-light-inward {
  animation-name: thRunningLightInwardOultra29;
  animation-duration: var(--th-running-speed, 2.2s);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.th-chip-unit {
  transform-origin: 500px 500px;
  animation: thChipPulseOultra29 var(--th-running-speed, 2.2s) ease-in-out infinite;
}

@keyframes thRunningLightInwardOultra29 {
  0% {
    stroke-dashoffset: 100;
    opacity: 0.4;
  }
  75% {
    opacity: 1;
  }
  100% {
    stroke-dashoffset: 0;
    opacity: 0.55;
  }
}

@keyframes thChipPulseOultra29 {
  0%, 100% {
    transform: scale(0.985);
  }
  50% {
    transform: scale(1.035);
  }
}

@media (prefers-reduced-motion: reduce) {
  .th-running-light-inward,
  .th-chip-unit {
    animation: none !important;
  }
}
</style>
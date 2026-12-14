<script setup>
/**
- Header Banner Input Pembayaran (Full-Bleed Tema Segar SDA)
- Developer ID / Signature: Oultra29
 */
defineProps({
  onKembali: { type: Function, required: true },
});
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40"
  >
    <!-- Overlay Gradien Air Segar -->
    <div
      class="absolute inset-0 bg-gradient-to-r from-teal-800/88 via-cyan-700/82 to-sky-700/78 pointer-events-none"
    ></div>

    <!-- Pendar Cahaya Aqua & Sunlit Gold -->
    <div
      class="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none"
    ></div>
    <div
      class="absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none"
    ></div>

    <!-- Garis Sorot Glassmorphism Atas -->
    <span
      class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
    ></span>

    <!-- Dekorasi Grafis Tetesan Air Bidang SDA -->
    <div
      class="absolute right-6 -bottom-14 w-72 h-72 opacity-20 pointer-events-none"
    >
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M100 20C100 20 40 100 40 140C40 173.137 66.8629 200 100 200C133.137 200 160 173.137 160 140C160 100 100 20 100 20"
          stroke="currentColor"
          stroke-width="8"
          class="text-amber-200"
        />
      </svg>
    </div>

    <!-- Konten -->
    <div
      class="sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
    >
      <div class="flex items-start gap-4 max-w-3xl">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2"></div>

          <h2
            class="text-xl sm:text-2xl lg:text-[26px] font-normal text-white leading-snug drop-shadow-sm"
          >
            Input Data Pembayaran
          </h2>
          <p
            class="text-md sm:text-md text-cyan-50/95 font-medium leading-relaxed"
          >
            DPUPR Kabupaten Karimun
          </p>
        </div>
      </div>

      <!-- Tombol Kembali -->
      <button
        type="button"
        @click="onKembali"
        class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 hover:from-sky-500 hover:via-cyan-500 hover:to-teal-500 text-white text-xs font-normal border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
      >
        <div
          class="w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-white flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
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
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </div>

        <span>Kembali</span>
      </button>
    </div>
  </section>
</template>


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
    class="sda-full-bleed print:hidden relative overflow-hidden bg-white bg-white bg-white bg-white text-slate-900 shadow-none,148,136,0.22)] border-b border-cyan-300/40"
  >
    <!-- Overlay Gradien Air Segar -->
    <div
      class="font-extrabold absolute inset-0 bg-white bg-white bg-white bg-white pointer-events-none"
    ></div>

    <!-- Pendar Cahaya Aqua & Sunlit Gold -->
    <div
      class="font-extrabold absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-white blur-3xl pointer-events-none"
    ></div>
    <div
      class="font-extrabold absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-white blur-3xl pointer-events-none"
    ></div>

    <!-- Garis Sorot Glassmorphism Atas -->
    <span
      class="font-extrabold absolute inset-x-0 top-0 h-px bg-white from-transparent via-white/70 to-transparent pointer-events-none"
    ></span>

    <!-- Dekorasi Grafis Tetesan Air Bidang SDA -->
    

    <!-- Konten -->
    <div
      class="font-extrabold sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
    >
      <div class="font-extrabold flex items-start gap-4 max-w-3xl">
        <div class="font-extrabold space-y-2">
          <div class="font-extrabold flex flex-wrap items-center gap-2"></div>

          <h2
            class="font-extrabold text-xl sm:text-2xl lg:text-[26px] text-slate-900 leading-snug drop-shadow-sm"
          >
            Input Data Pembayaran
          </h2>
          <p
            class="font-extrabold text-md sm:text-md text-slate-900 leading-relaxed"
          >
            DPUPR Kabupaten Karimun
          </p>
        </div>
      </div>

      <!-- Tombol Kembali -->
      <button
        type="button"
        @click="onKembali"
        class="font-extrabold group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-transparent bg-transparent bg-transparent bg-transparent bg-transparent bg-transparent bg-transparent text-slate-900 text-xs border border-cyan-300/60 shadow-none,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
      >
        <div
          class="font-extrabold w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-slate-900 flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-none"
        >
          <svg
            class="font-extrabold w-3.5 h-3.5"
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

<style scoped>
/* === OULTRA29_PEMBAYARAN_INPUT_EXTRABOLD === */
[data-page="input-pembayaran"] h1,
[data-page="input-pembayaran"] p,
[data-page="input-pembayaran"] button,
[data-page="input-pembayaran"] span {
  font-weight: 800;
}
</style>

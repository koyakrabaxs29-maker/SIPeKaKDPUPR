<script setup>
/**
- Komponen Bar Tombol Aksi Form Pembayaran (Tema Segar SDA)
- Developer ID / Signature: Oultra29
 */
defineProps({
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(["reset", "batal", "print"]);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="print:hidden flex flex-wrap items-center justify-between gap-4 pt-2"
  >
    <button
      type="button"
      @click="emit('reset')"
      :disabled="saving"
      class="px-5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-normal rounded-xl border border-rose-200 transition cursor-pointer disabled:opacity-50"
    >
      Reset Form
    </button>

    <div class="flex items-center space-x-3">
      <button
        type="button"
        @click="emit('batal')"
        :disabled="saving"
        class="px-6 py-3 bg-white hover:bg-teal-50 text-teal-800 font-normal rounded-xl border border-cyan-200 transition cursor-pointer disabled:opacity-50"
      >
        Batal
      </button>

      <div class="flex flex-wrap items-center justify-end gap-3">
        <!-- 1. Tombol Simpan ke Database -->
        <button
          type="submit"
          :disabled="saving"
          class="px-6 py-3 bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 text-white font-normal rounded-xl shadow-md transition cursor-pointer uppercase text-xs tracking-wider disabled:opacity-60"
        >
          {{ saving ? "Menyimpan ke Database..." : "Simpan" }}
        </button>

        <!-- 2. Tombol Print -->
        <button
          type="button"
          :disabled="saving"
          @click="emit('print')"
          class="px-5 py-3 bg-amber-300 hover:bg-amber-200 text-teal-950 font-normal rounded-xl border border-amber-400/60 shadow-md transition cursor-pointer uppercase text-xs tracking-wider disabled:opacity-60 inline-flex items-center gap-2"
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
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          <span>Print</span>
        </button>
      </div>
    </div>
  </div>
</template>
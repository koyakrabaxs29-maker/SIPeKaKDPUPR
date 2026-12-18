<script setup>
/**
- Header Banner Input Pembayaran (Full-Bleed Tema Segar SDA)
- Developer ID / Signature: Oultra29
 */
defineProps({
  onKembali: { type: Function, required: true },
});
</script>
<script>
import { isSuperAdminUser } from "../../utils/roleBanner.js";
// [Oultra29] Resolusi nama bidang dinamis dari sesi user login (contoh: "Bidang Cipta Karya Dinas Pekerjaan Umum dan Penataan Ruang")
function resolveActiveBidangOultra29() {
  try {
    const storages = [window.localStorage, window.sessionStorage];
    for (const st of storages) {
      if (!st) continue;
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        const raw = st.getItem(k);
        if (!raw) continue;
        let parsed = null;
        try { parsed = JSON.parse(raw); } catch (_) { parsed = raw; }
        const candidates = [];
        if (typeof parsed === 'string') {
          candidates.push(parsed);
        } else if (parsed && typeof parsed === 'object') {
          const stack = [parsed];
          while (stack.length) {
            const cur = stack.pop();
            if (!cur || typeof cur !== 'object') continue;
            for (const [prop, val] of Object.entries(cur)) {
              if (typeof val === 'string' && /bidang|nama|role|jabatan|unit|divisi|instansi|opd|sotk/i.test(prop)) {
                candidates.push(val);
              } else if (val && typeof val === 'object') {
                stack.push(val);
              }
            }
          }
        }
        for (const text of candidates) {
          if (typeof text !== 'string') continue;
          const m = text.match(/(?:Admin\s+)?(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[•|\-]|\s+Dinas|\s+DPUPR|$)/i);
          if (m && m[1]) {
            return m[1].trim().replace(/\s+/g, ' ');
          }
        }
      }
    }
    const domRoleEl = document.querySelector('header button, nav button, [class*="user"], [class*="profile"], [class*="role"]');
    if (domRoleEl && domRoleEl.textContent) {
      const mDom = domRoleEl.textContent.match(/Admin\s+(Bidang\s+[A-Za-z0-9\s]+?)(?:\s*[v⌄▾▼]|\s*$)/i);
      if (mDom && mDom[1]) {
        return mDom[1].trim().replace(/\s+/g, ' ');
      }
    }
  } catch (e) {}
  return 'Bidang Cipta Karya';
}

export default {
  computed: {
    isSuperAdminBanner() { return isSuperAdminUser(); },
    activeBidangLabel() {
      if (isSuperAdminUser()) return "Oultra|29 Product Developer";
      return resolveActiveBidangOultra29();
    },
    activeBidangFullTitle() {
      return `${resolveActiveBidangOultra29()} Dinas Pekerjaan Umum dan Penataan Ruang`;
    }
  }
};
</script>

<template>
  <section
    data-developer-id="Oultra29"
    class="sda-full-bleed print:hidden relative overflow-hidden bg-gradient- text-slate-900 shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40 bg-white text-slate-900 border-b border-slate-200"
  >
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

    <!-- Konten -->
    <div
      class="sda-inner relative z-10 py-7 sm:py-9 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
    >
      <div class="flex items-start gap-4 max-w-3xl">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2"></div>

          <h2
            class="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-slate-900 leading-snug drop-shadow-sm"
          >
            Input Data Pembayaran
          </h2>
          <p
            class="text-md sm:text-md text-slate-900 font-medium leading-relaxed"
          >
            <template v-if="isSuperAdminBanner">{{ activeBidangLabel }}</template><template v-else>{{ activeBidangLabel }} &bull; Dinas Pekerjaan Umum dan Penataan Ruang</template>
          </p>
        </div>
      </div>

      <!-- Tombol Kembali -->
      <button
        type="button"
        @click="onKembali"
        class="group relative overflow-hidden inline-flex items-center space-x-3 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-600 hover:from-sky-500 hover:via-cyan-500 hover:to-teal-500 text-white text-xs font-bold border border-cyan-300/60 shadow-[0_10px_25px_rgba(15,118,110,0.28)] transition-all duration-300 shrink-0 cursor-pointer active:scale-[0.97] tracking-wider uppercase"
      >
        <div
          class="w-6 h-6 rounded-lg bg-white/20 border border-white/35 text-slate-900 font-bold flex items-center justify-center transition-all duration-300 group-hover:-translate-x-0.5 shadow-sm"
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

        <span class="font-extrabold">Kembali</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
/* [Oultra29:CLEAN_components_pembayaran_PembayaranInputHeader_vue] Banner putih bersih & sembunyikan ikon tetes air */
section svg[class*="drop"],
section [class*="water-drop"],
section [class*="droplet"],
section .pupr-water-drop-ornament {
  display: none !important;
}
</style>




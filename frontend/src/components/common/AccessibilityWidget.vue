<script setup>
/**
- Widget Kontrol Aksesibilitas Mengambang (macOS Frosted Aqua Glass)
- Tema Segar Sumber Daya Air (Ocean Teal - Aqua Cyan, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */

import { useAccessibility } from "../../composables/useAccessibility";

const {
  settings,
  isOpen,
  isSpeaking,
  announcement,
  setFontSize,
  toggleOption,
  resetAll,
  speakContent,
  stopSpeech,
  bindGlobalShortcuts,
} = useAccessibility();

bindGlobalShortcuts();

const toggleItems = [
  {
    key: "highContrast",
    label: "Kontras Tinggi",
    desc: "Perjelas batas & warna teks",
  },
  {
    key: "grayscale",
    label: "Skala Abu-abu",
    desc: "Kurangi kelelahan mata akibat warna",
  },
  {
    key: "readableFont",
    label: "Font Mudah Dibaca",
    desc: "Huruf sans-serif & spasi lebar",
  },
  {
    key: "highlightLinks",
    label: "Sorot Tautan & Tombol",
    desc: "Tandai area yang dapat diklik",
  },
  {
    key: "reduceMotion",
    label: "Kurangi Animasi",
    desc: "Hentikan efek gerak berlebih",
  },
];
</script>

<template>
  <div data-developer-id="Oultra29" class="a11y-widget-root print:hidden fixed bottom-5 right-5 z-50">
    <!-- Live Region untuk Pembaca Layar -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ announcement }}
    </div>

    <!-- Panel Kontrol Aksesibilitas -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-3 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-3 scale-95"
    >
      <div
        v-if="isOpen"
        role="dialog"
        aria-label="Pengaturan Aksesibilitas Sistem"
        class="mb-3 w-80 sm:w-96 rounded-2xl bg-white/95 backdrop-blur-2xl backdrop-saturate-150 border border-sky-200/90 text-slate-900 shadow-[0_20px_50px_rgba(13,148,136,0.25)] overflow-hidden"
      >
        <!-- Titlebar Segar SDA -->
        <div
          class="px-5 py-3.5 border-b border-sky-300/40 bg-white from-white via-white to-slate-700 text-slate-900 flex items-center justify-between"
        >
          <div class="flex items-center space-x-2.5">
            <span class="w-2.5 h-2.5 rounded-full bg-amber-300"></span>
            <h2
              class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900"
            >
              Menu Aksesibilitas
            </h2>
          </div>
          <button
            type="button"
            @click="isOpen = false"
            aria-label="Tutup panel aksesibilitas"
            class="p-1.5 rounded-lg text-sky-100 hover:text-slate-900 hover:bg-white transition cursor-pointer"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div class="p-4 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          <!-- Pengaturan Ukuran Teks -->
          <div class="space-y-2">
            <div
              class="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]"
            >
              Ukuran Teks Aplikasi
            </div>
            <div class="grid grid-cols-3 gap-2">
              <button
                type="button"
                @click="setFontSize('normal')"
                :aria-pressed="settings.fontSize === 'normal'"
                :class="[
                  'py-2 px-2 rounded-xl font-bold border transition cursor-pointer',
                  settings.fontSize === 'normal'
                    ? 'bg-white from-white to-cyan-600 text-slate-900 border-blue-500 shadow-xs'
                    : 'bg-sky-50/70 text-slate-800 border-sky-200 hover:bg-sky-100/80',
                ]"
              >
                Normal (100%)
              </button>
              <button
                type="button"
                @click="setFontSize('large')"
                :aria-pressed="settings.fontSize === 'large'"
                :class="[
                  'py-2 px-2 rounded-xl font-bold border transition cursor-pointer',
                  settings.fontSize === 'large'
                    ? 'bg-white from-white to-cyan-600 text-slate-900 border-blue-500 shadow-xs'
                    : 'bg-sky-50/70 text-slate-800 border-sky-200 hover:bg-sky-100/80',
                ]"
              >
                Besar (112%)
              </button>
              <button
                type="button"
                @click="setFontSize('xlarge')"
                :aria-pressed="settings.fontSize === 'xlarge'"
                :class="[
                  'py-2 px-2 rounded-xl font-bold border transition cursor-pointer',
                  settings.fontSize === 'xlarge'
                    ? 'bg-white from-white to-cyan-600 text-slate-900 border-blue-500 shadow-xs'
                    : 'bg-sky-50/70 text-slate-800 border-sky-200 hover:bg-sky-100/80',
                ]"
              >
                Ekstra (125%)
              </button>
            </div>
          </div>

          <!-- Tombol Toggle Tampilan -->
          <div class="space-y-2">
            <div
              class="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]"
            >
              Penyesuaian Visual &amp; Navigasi
            </div>
            <div class="space-y-1.5">
              <button
                v-for="item in toggleItems"
                :key="item.key"
                type="button"
                @click="toggleOption(item.key, item.label)"
                :aria-pressed="settings[item.key]"
                :class="[
                  'w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition cursor-pointer',
                  settings[item.key]
                    ? 'bg-blue-50 border-blue-400 text-slate-900 shadow-2xs'
                    : 'bg-white border-sky-200/80 text-slate-800 hover:bg-sky-50/60',
                ]"
              >
                <div>
                  <div class="font-bold text-slate-900">{{ item.label }}</div>
                  <div class="text-[10px] text-blue-700/80">{{ item.desc }}</div>
                </div>
                <span
                  :class="[
                    'px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase',
                    settings[item.key]
                      ? 'bg-amber-500 text-slate-900'
                      : 'bg-sky-100 text-blue-700',
                  ]"
                >
                  {{ settings[item.key] ? "Aktif" : "Off" }}
                </span>
              </button>
            </div>
          </div>

          <!-- Pembaca Suara (Text-to-Speech Bahasa Indonesia) -->
          <div class="space-y-2 pt-2 border-t border-sky-100">
            <div
              class="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]"
            >
              Pembaca Suara (Bahasa Indonesia)
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="speakContent"
                class="flex-1 py-2.5 px-3 rounded-xl bg-white from-white to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-slate-900 font-bold border border-blue-400/50 transition cursor-pointer shadow-xs"
              >
                {{
                  isSpeaking ? "Membaca Halaman..." : "Bacakan Teks / Halaman"
                }}
              </button>
              <button
                v-if="isSpeaking"
                type="button"
                @click="stopSpeech"
                class="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-slate-900 font-bold border border-rose-400/50 transition cursor-pointer"
              >
                Stop
              </button>
            </div>
            <p class="text-[10px] text-blue-700/80 leading-relaxed">
              Blok/sorot teks tertentu untuk membacakan bagian pilihan, atau
              langsung klik untuk membaca konten utama.
            </p>
          </div>

          <!-- Footer Reset & Pintasan -->
          <div
            class="pt-2 border-t border-sky-100 flex items-center justify-between gap-2"
          >
            <span class="text-[10px] text-blue-700/80 font-mono font-semibold">
              Pintasan: Alt+A | Alt+R
            </span>
            <button
              type="button"
              @click="resetAll"
              class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 transition cursor-pointer"
            >
              Reset Semua
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Tombol Pemicu Mengambang -->
    <div class="flex justify-end">
      <button
        type="button"
        @click="isOpen = !isOpen"
        :aria-expanded="isOpen"
        aria-label="Buka Pengaturan Aksesibilitas (Pintasan Alt + A)"
        title="Aksesibilitas (Alt + A)"
        class="group inline-flex items-center space-x-2.5 px-4 py-3 rounded-2xl bg-white from-white via-white to-slate-700 hover:from-white hover:to-sky-500 backdrop-blur-2xl text-amber-200 border border-sky-300/60 hover:border-amber-200 shadow-[0_8px_28px_rgba(13,148,136,0.35)] transition-all duration-200 cursor-pointer"
      >
        <svg
          class="w-5 h-5 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="5" r="1.75" stroke-width="2" />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4.5 9.5h15M12 9.5v5m0 0l-3 5.5m3-5.5l3 5.5"
          />
        </svg>
      </button>
    </div>
  </div>
</template>
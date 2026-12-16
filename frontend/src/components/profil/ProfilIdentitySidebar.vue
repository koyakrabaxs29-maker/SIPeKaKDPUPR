<!--
  Kartu Foto Profil & Navigasi Tab Halaman Profil Pengguna
  SIPeKaK DPUPR - Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { computed, ref, watch } from "vue";
import { isCrossBidangEntity, resolveSotkLabel } from "../../utils/sotkHelper"; // Developer ID: Oultra29

const props = defineProps({
  profil: { type: Object, required: true },
  avatarUrl: { type: String, required: true },
  namaTampil: { type: String, required: true },
  activeTab: { type: String, required: true },
});

const emit = defineEmits(["update:activeTab"]);

const imgError = ref(false);

watch(
  () => props.avatarUrl,
  () => {
    imgError.value = false;
  },
);

const showImage = computed(() => Boolean(props.avatarUrl) && !imgError.value);

const isCrossBidang = computed(() => isCrossBidangEntity(props.profil || {}));
const activeSotkLabel = computed(() => resolveSotkLabel(props.profil || {}));

const initials = computed(() => {
  const clean = String(props.namaTampil || props.profil?.nama || "SDA").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SDA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="lg:col-span-4 rounded-2xl bg-sky-50/55 border border-sky-200/85 p-6 flex flex-col items-center text-center justify-between"
  >
    <div class="w-full flex flex-col items-center">
      <img
        v-if="showImage"
        :src="avatarUrl"
        alt="Foto Profil"
        @error="imgError = true"
        class="w-28 h-28 rounded-full object-cover border-2 border-amber-400 shadow-[0_6px_24px_rgba(13,148,136,0.22)] bg-white mb-4"
      />
      <div
        v-else
        aria-label="Foto Profil"
        class="w-28 h-28 rounded-full border-2 border-amber-400 shadow-[0_6px_24px_rgba(13,148,136,0.22)] bg-whiter from-white to-cyan-600 text-slate-900 flex items-center justify-center text-2xl font-extrabold tracking-wider mb-4 select-none"
      >
        {{ initials }}
      </div>

      <span
        v-if="profil.role"
        class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 mb-2"
      >
        {{ profil.role }}
      </span>

      <h2 class="text-lg font-extrabold text-slate-900 leading-snug">
        {{ namaTampil }}
      </h2>

      <p class="text-xs font-mono font-bold text-sky-700 mt-1">
        NIP. {{ profil.nip || "-" }}
      </p>

      <p
        v-if="profil.jabatan"
        class="text-xs text-slate-700/85 mt-1.5 font-medium"
      >
        {{ profil.jabatan }}
      </p>
    </div>

    <div
      class="w-full mt-6 pt-5 border-t border-sky-200/80 space-y-2 text-left"
    >
      <div
        class="px-3.5 py-2.5 rounded-xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <div
          class="text-[10px] font-extrabold uppercase tracking-wider text-blue-700"
        >
          Unit Kerja
        </div>
        <div class="text-xs font-extrabold text-slate-900 mt-0.5">
          {{ activeSotkLabel }}
        </div>
        <div
          v-if="!isCrossBidang"
          class="text-[11px] text-blue-700/80"
        >
          Dinas PUPR Kabupaten Karimun
        </div>
      </div>

      <div class="pt-2 space-y-1.5">
        <button
          type="button"
          @click="emit('update:activeTab', 'biodata')"
          :class="
            activeTab === 'biodata'
              ? 'bg-white from-white to-cyan-600 text-slate-900 border-blue-500 shadow-xs'
              : 'bg-white hover:bg-sky-50 text-slate-800 border-sky-200/80'
          "
          class="w-full px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2.5 transition cursor-pointer"
        >
          <svg
            class="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>Informasi Biodata</span>
        </button>

        <button
          type="button"
          @click="emit('update:activeTab', 'keamanan')"
          :class="
            activeTab === 'keamanan'
              ? 'bg-white from-white to-cyan-600 text-slate-900 border-blue-500 shadow-xs'
              : 'bg-white hover:bg-sky-50 text-slate-800 border-sky-200/80'
          "
          class="w-full px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2.5 transition cursor-pointer"
        >
          <svg
            class="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>Keamanan &amp; Kata Sandi</span>
        </button>
      </div>
    </div>
  </div>
</template>

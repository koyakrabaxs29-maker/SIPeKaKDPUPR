<!--
  Sidebar Navigasi Halaman Pengaturan - SIPeKaK DPUPR Karimun
  Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
  Developer ID / Signature: Oultra29
-->
<script setup>
defineProps({
  activeTab: {
    type: String,
    required: true
  },
  user: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:activeTab']);
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="lg:col-span-4 rounded-2xl bg-cyan-50/55 border border-cyan-200/85 p-6 flex flex-col justify-between"
  >
    <div class="space-y-4">
      <!-- Info Akun Ringkas -->
      <div class="p-4 rounded-2xl bg-white border border-cyan-200/80 shadow-2xs flex items-center gap-3.5">
        <div
          class="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-xs"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </div>
        <div class="min-w-0">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
            Akun Aktif
          </div>
          <div class="text-xs font-extrabold text-teal-950 truncate mt-0.5">
            {{ user?.nama_lengkap || user?.username || 'Pengguna DPUPR' }}
          </div>
          <div class="text-[11px] font-mono font-bold text-cyan-700 truncate">
            NIP: {{ user?.nip || '-' }}
          </div>
        </div>
      </div>

      <!-- Menu Kategori Pengaturan -->
      <div class="space-y-1.5 pt-1">
        <div class="px-1 text-[10px] font-extrabold uppercase tracking-wider text-teal-800 mb-2">
          Menu Pengaturan
        </div>

        <button
          type="button"
          @click="emit('update:activeTab', 'keamanan')"
          :class="
            activeTab === 'keamanan'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-teal-500 shadow-xs'
              : 'bg-white hover:bg-cyan-50 text-teal-900 border-cyan-200/80'
          "
          class="w-full px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2.5 transition cursor-pointer"
        >
          <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>Keamanan &amp; Kata Sandi</span>
        </button>

        <button
          type="button"
          @click="emit('update:activeTab', 'preferensi')"
          :class="
            activeTab === 'preferensi'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-teal-500 shadow-xs'
              : 'bg-white hover:bg-cyan-50 text-teal-900 border-cyan-200/80'
          "
          class="w-full px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2.5 transition cursor-pointer"
        >
          <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
            />
          </svg>
          <span>Preferensi Sistem &amp; Cetak</span>
        </button>
      </div>
    </div>

    <!-- Info Sistem Bawah -->
    <div class="mt-6 pt-4 border-t border-cyan-200/80">
      <div class="px-3.5 py-2.5 rounded-xl bg-white border border-cyan-200/80 shadow-2xs">
        <div class="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
          Aplikasi
        </div>
        <div class="text-xs font-extrabold text-teal-950 mt-0.5">SIPeKaK &bull; SIPeKaK DPUPR</div>
        <div class="text-[11px] text-teal-700/80">DPUPR Kabupaten Karimun</div>
      </div>
    </div>
  </div>
</template>
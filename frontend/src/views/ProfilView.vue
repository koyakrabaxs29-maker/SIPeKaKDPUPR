<!--
  Halaman Profil Pengguna (macOS Frosted Aqua Glass Window)
  Tema Segar Sumber Daya Air (Zero Navy Blue)
  SIPeKaK DPUPR - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import ProfilIdentitySidebar from "../components/profil/ProfilIdentitySidebar.vue";
import ProfilBiodataTab from "../components/profil/ProfilBiodataTab.vue";
import ProfilSecurityTab from "../components/profil/ProfilSecurityTab.vue";
import { useUserProfile } from "../composables/useUserProfile";

const {
  activeTab,
  isEditing,
  saving,
  notif,
  profil,
  formEdit,
  formPassword,
  avatarUrl,
  namaTampil,
  whatsappTampil,
  mulaiEdit,
  batalEdit,
  simpanBiodata,
  simpanPassword,
  kembaliKeSebelumnya,
} = useUserProfile();
</script>

<template>
  <div
    data-developer-id="Oultra29"
    class="min-h-[calc(100vh-4.5rem)] w-full pt-8 pb-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center"
  >
    <div
      class="w-full max-w-5xl rounded-3xl overflow-hidden bg-white/95 text-teal-950 border border-cyan-200/90 shadow-[0_24px_60px_rgba(13,148,136,0.18)] backdrop-blur-2xl backdrop-saturate-150 relative"
    >
      <div
        class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none z-20"
      ></div>

      <div
        class="px-5 py-3.5 bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white border-b border-cyan-300/40 flex items-center justify-between gap-4"
      >
        <div class="flex items-center gap-2">
          <button
            type="button"
            title="Tutup & Kembali"
            @click="kembaliKeSebelumnya"
            class="w-3.5 h-3.5 rounded-full bg-[#FF5F56] hover:brightness-110 border border-black/20 transition cursor-pointer"
          ></button>
          <span
            class="w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-black/20"
          ></span>
          <span
            class="w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-black/20"
          ></span>
          <span
            class="ml-3 text-[11px] font-extrabold tracking-wider uppercase text-amber-200"
          >
            Profil Pengguna &bull; SIPeKaK DPUPR
          </span>
        </div>

        <button
          type="button"
          @click="kembaliKeSebelumnya"
          class="px-3.5 py-1.5 rounded-xl bg-white text-teal-800 hover:bg-amber-50 text-xs font-extrabold border border-amber-200 shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
        >
          <svg
            class="w-3.5 h-3.5 text-teal-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2.2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span>Kembali</span>
        </button>
      </div>

      <div
        v-if="notif.show"
        :class="
          notif.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-rose-50 border-rose-200 text-rose-800'
        "
        class="mx-5 sm:mx-7 mt-5 px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between"
      >
        <span>{{ notif.message }}</span>
        <button
          type="button"
          @click="notif.show = false"
          class="font-bold ml-4 cursor-pointer"
        >
          &#10005;
        </button>
      </div>

      <div class="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ProfilIdentitySidebar
          :profil="profil"
          :avatarUrl="avatarUrl"
          :namaTampil="namaTampil"
          v-model:activeTab="activeTab"
        />

        <div
          class="lg:col-span-8 rounded-2xl bg-cyan-50/45 border border-cyan-200/80 p-6 flex flex-col justify-between"
        >
          <ProfilBiodataTab
            v-if="activeTab === 'biodata'"
            :profil="profil"
            :formEdit="formEdit"
            :namaTampil="namaTampil"
            :whatsappTampil="whatsappTampil"
            :isEditing="isEditing"
            :saving="saving"
            @mulai-edit="mulaiEdit"
            @batal-edit="batalEdit"
            @simpan-biodata="simpanBiodata"
          />

          <ProfilSecurityTab
            v-else
            :formPassword="formPassword"
            :saving="saving"
            @simpan-password="simpanPassword"
          />

          <div
            class="mt-6 pt-4 border-t border-cyan-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-teal-700/80 font-medium"
          >
            <span
              >SIPeKaK &bull; DPUPR Kab. Karimun</span
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<!--
  Halaman Penuh Pengaturan Sistem & Keamanan (macOS Frosted Aqua Glass Window)
  Tema Segar Sumber Daya Air (Zero Navy Blue)
  SIPeKaK DPUPR Karimun - Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
import { getOultraGpsCoords } from "../../utils/oultraGeo.js"; // [Oultra29]
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import SettingsSidebar from "./settings/SettingsSidebar.vue";
import SecuritySettingsTab from "./settings/SecuritySettingsTab.vue";
import PreferencesSettingsTab from "./settings/PreferencesSettingsTab.vue";

const props = defineProps({
  show: { type: Boolean, required: true },
});

const emit = defineEmits(["close"]);

const activeTab = ref("keamanan");

const notif = reactive({
  show: false,
  type: "success",
  message: "",
});

const currentUser = computed(() => {
  try {
    const raw =
      localStorage.getItem("user") ||
      localStorage.getItem("userData") ||
      localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
});

const showNotif = ({ type, message }) => {
  notif.type = type;
  notif.message = message;
  notif.show = true;
  setTimeout(() => {
    notif.show = false;
  }, 4000);
};

const tutupPengaturan = () => {
  document.body.style.overflow = "";
  emit("close");
};

watch(
  () => props.show,
  (isShown) => {
    if (isShown) {
      activeTab.value = "keamanan";
      notif.show = false;
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  },
  { immediate: true },
);

const handleKeydown = (e) => {
  if (e.key === "Escape" && props.show) {
    tutupPengaturan();
  }
};

onMounted(() => window.addEventListener("keydown", handleKeydown));
onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      data-developer-id="Oultra29"
      class="font-extrabold fixed inset-0 z-[9999] overflow-y-auto bg-white/45 backdrop-blur-xl px-4 py-6 sm:px-6 sm:py-10 flex items-start justify-center"
    >
      <!-- Wadah Utama macOS Frosted Aqua Glass Window -->
      <div
        class="font-extrabold w-full max-w-5xl rounded-3xl overflow-hidden bg-white/95 text-slate-900 border border-sky-200/90 shadow-[0_28px_70px_rgba(13,148,136,0.28)] backdrop-blur-2xl backdrop-saturate-150 relative my-auto"
      >

        <!-- Window Title Bar Segar SDA -->
        <div
          class="font-extrabold px-5 py-3.5 bg-white    text-slate-900 border-b border-sky-300/40 flex items-center justify-between gap-4"
        >
          <div class="font-extrabold flex items-center gap-2">
            <button
              type="button"
              title="Tutup Halaman Pengaturan"
              @click="tutupPengaturan"
              class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#FF5F56] hover:brightness-110 border border-black/20 transition cursor-pointer"
            ></button>
            <span
              class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-black/20"
            ></span>
            <span
              class="font-extrabold w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-black/20"
            ></span>
            <span
              class="ml-3 text-[11px] font-extrabold tracking-wider uppercase text-slate-800"
            >
              Pengaturan Sistem &bull; SIPeKaK DPUPR
            </span>
          </div>

          <button
            type="button"
            @click="tutupPengaturan"
            class="px-3.5 py-1.5 rounded-xl bg-white text-slate-700 hover:bg-amber-50 text-xs font-extrabold border border-amber-200 shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <svg
              class="font-extrabold w-3.5 h-3.5 text-blue-600"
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

        <!-- Banner Notifikasi -->
        <div
          v-if="notif.show"
          :class="
            notif.type === 'success'
              ? 'bg-white border-blue-200 text-slate-900'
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

        <!-- Konten 2 Kolom Modular -->
        <div class="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SettingsSidebar v-model:activeTab="activeTab" :user="currentUser" />

          <div
            class="lg:col-span-8 rounded-2xl bg-sky-50/45 border border-sky-200/80 p-6 flex flex-col justify-between"
          >
            <SecuritySettingsTab
              v-if="activeTab === 'keamanan'"
              @notify="showNotif"
            />

            <PreferencesSettingsTab v-else @notify="showNotif" />

            <div
              class="mt-6 pt-4 border-t border-sky-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-700/80 font-medium"
            >
              <span
                >SIPeKaK &bull; DPUPR Kab. Karimun</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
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


<script setup>
/**
- Main Header Navigation - SIPeKaK DPUPR Kabupaten Karimun
- Style: Sticky Fresh Translucent Aqua Glass Navbar (Summer / Water SDA Theme)
- Developer ID / Signature: Oultra29
 */

import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import HeaderLogo from "./header/HeaderLogo.vue";
import UserProfileModal from "./header/UserProfileModal.vue";
import ChangePasswordModal from "./header/ChangePasswordModal.vue";
import { resolveSotkLabel } from "../utils/sotkHelper"; // Developer ID: Oultra29

const router = useRouter();
const route = useRoute();

const getStoredUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

const user = ref(getStoredUser());
const avatarError = ref(false);
const isScrolled = ref(false);
const showDropdown = ref(false);
const showProfileModal = ref(false);
const activeUserSotkLabel = computed(() => resolveSotkLabel(user.value || {})); // Developer ID: Oultra29
const showSettingModal = ref(false);

const fallbackAvatarUrl = computed(() => {
  const seed = user.value?.username || user.value?.nip || "user";
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
});

const userAvatarUrl = computed(() => {
  if (avatarError.value || !user.value) {
    return fallbackAvatarUrl.value;
  }

  const rawPhoto = user.value.photo || user.value.foto;
  if (!rawPhoto || typeof rawPhoto !== "string") {
    return fallbackAvatarUrl.value;
  }

  const trimmed = rawPhoto.trim();
  if (!trimmed) {
    return fallbackAvatarUrl.value;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:image")) {
    return trimmed;
  }

  const baseURL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
  return `${baseURL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
});

const handleAvatarError = () => {
  avatarError.value = true;
};

const isActive = (path) => {
  if (path === "/") return route.path === "/";
  return route.path.startsWith(path);
};

const handleScroll = () => {
  isScrolled.value = window.scrollY > 10;
};

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const closeDropdown = (e) => {
  if (!e.target.closest(".user-dropdown-container")) {
    showDropdown.value = false;
  }
};

const handleKeydown = (e) => {
  if (e.key === "Escape") {
    if (showDropdown.value && !showProfileModal.value && !showSettingModal.value) {
      showDropdown.value = false;
    }
  }
};

const syncUserFromStorage = () => {
  user.value = getStoredUser();
  avatarError.value = false;
};

watch(
  () => route.fullPath,
  () => {
    syncUserFromStorage();
    showDropdown.value = false;
  }
);

onMounted(() => {
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("click", closeDropdown);
  window.addEventListener("keydown", handleKeydown);
  window.addEventListener("storage", syncUserFromStorage);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("click", closeDropdown);
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("storage", syncUserFromStorage);
});

const handleProfileUpdated = (updatedUser) => {
  const merged = { ...(user.value || {}), ...updatedUser };
  user.value = merged;
  avatarError.value = false;
  try {
    localStorage.setItem("user", JSON.stringify(merged));
  } catch {
    // Abaikan jika localStorage penuh/terbatas
  }
};

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  user.value = null;
  avatarError.value = false;
  showDropdown.value = false;
  router.push("/login");
};

const openProfil = () => {
  showDropdown.value = false;
  showProfileModal.value = true;
};

const openSetting = () => {
  showDropdown.value = false;
  showSettingModal.value = true;
};
</script>

<template>
          <header
    data-developer-id="Oultra29"
    :class="[
      'print:hidden sticky top-0 z-50 w-full transition-all duration-300',
      !isScrolled && (isActive('/') || isActive('/home'))
        ? 'bg-transparent border-b border-transparent shadow-none'
        : 'bg-gradient-to-r from-teal-800/95 via-cyan-700/95 to-sky-700/95 backdrop-blur-2xl border-b border-cyan-300/30 shadow-[0_8px_28px_rgba(13,148,136,0.25)]',
    ]"
  >
    <!-- Garis Aksen Tipis Emas-Matahari & Air -->
    <div
      class="h-[3px] w-full bg-gradient-to-r from-amber-300/90 via-teal-300/80 to-cyan-300/90"
    ></div>

    <div class="sda-inner h-16 flex items-center justify-between gap-3">
      <!-- Logo Komponen -->
      <div class="drop-shadow-xs">
        <HeaderLogo />
      </div>

      <!-- Menu Navigasi Utama & Akun -->
      <nav class="flex items-center gap-1 sm:gap-1.5 py-1">
        <div class="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto">
          <button
            @click="router.push('/')"
            :class="[
              'px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/') || isActive('/home')
                ? 'bg-white text-[#0e6b74] border-white shadow-sm shadow-teal-950/25'
                : 'text-teal-50/90 hover:text-white hover:bg-white/15 border-transparent',
            ]"
          >
            Dashboard
          </button>

          <button
            @click="router.push('/kegiatan')"
            :class="[
              'px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/kegiatan')
                ? 'bg-white text-[#0e6b74] border-white shadow-sm shadow-teal-950/25'
                : 'text-teal-50/90 hover:text-white hover:bg-white/15 border-transparent',
            ]"
          >
            Kegiatan
          </button>

          <button
            @click="router.push('/pembayaran')"
            :class="[
              'px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/pembayaran')
                ? 'bg-white text-[#0e6b74] border-white shadow-sm shadow-teal-950/25'
                : 'text-teal-50/90 hover:text-white hover:bg-white/15 border-transparent',
            ]"
          >
            Pembayaran
          </button>

          <button
            @click="router.push('/squad')"
            :class="[
              'px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/squad')
                ? 'bg-white text-[#0e6b74] border-white shadow-sm shadow-teal-950/25'
                : 'text-teal-50/90 hover:text-white hover:bg-white/15 border-transparent',
            ]"
          >
            SDA Squad
          </button>
        </div>

        <!-- Akun Pengguna / Sign In -->
        <div
          v-if="user"
          class="relative user-dropdown-container ml-2 pl-2.5 border-l border-white/25 shrink-0"
        >
          <button
            @click="toggleDropdown"
            class="flex items-center space-x-2.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition shadow-xs cursor-pointer backdrop-blur-md"
          >
            <img
              :src="userAvatarUrl"
              @error="handleAvatarError"
              alt="Avatar"
              class="w-6 h-6 rounded-full object-cover border border-amber-300 bg-teal-900 shrink-0"
            />
            <span class="max-w-[130px] truncate">{{
              user.nama_lengkap || user.username
            }}</span>
            <svg
              class="w-3.5 h-3.5 text-cyan-100 transition-transform duration-200"
              :class="{ 'rotate-180': showDropdown }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M19 9l-7 7-7-7"
              ></path>
            </svg>
          </button>

          <!-- Dropdown Akun (Frosted Aqua Glass) -->
          <div
            v-if="showDropdown"
            class="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 border border-cyan-200 shadow-[0_14px_34px_rgba(13,148,136,0.22)] py-2 z-50 backdrop-blur-xl text-teal-950"
          >
            <div class="px-4 py-2.5 border-b border-cyan-100 bg-teal-50/70">
              <p class="text-xs font-extrabold text-teal-950 truncate">
                {{ user.nama_lengkap || user.username }}
              </p>
              <p class="text-[11px] text-teal-700 font-mono font-semibold mt-0.5">
                NIP: {{ user.nip || "-" }}
              </p>
              <p class="text-[11px] font-bold text-teal-800 truncate mt-0.5">
                {{ activeUserSotkLabel }}
              </p>
            </div>

            <button
              @click="openProfil"
              class="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs font-bold hover:bg-teal-50 text-teal-800 hover:text-teal-950 transition text-left cursor-pointer"
            >
              <svg
                class="w-4 h-4 text-teal-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                ></path>
              </svg>
              <span>Profil</span>
            </button>

            <button
              @click="openSetting"
              class="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs font-bold hover:bg-amber-50/70 text-teal-800 hover:text-amber-900 transition text-left cursor-pointer"
            >
              <svg
                class="w-4 h-4 text-amber-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
              </svg>
              <span>Pengaturan</span>
            </button>

            <div class="border-t border-cyan-100 my-1"></div>

            <button
              @click="handleLogout"
              class="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs font-extrabold hover:bg-rose-50 text-rose-600 hover:text-rose-700 transition text-left cursor-pointer"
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
                  stroke-width="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                ></path>
              </svg>
              <span>Keluar</span>
            </button>
          </div>
        </div>

        <!-- Tombol Sign In -->
        <button
          v-else
          @click="router.push('/login')"
          class="ml-3 shrink-0 bg-amber-400 hover:bg-amber-300 text-teal-950 font-extrabold text-xs tracking-wider uppercase px-5 py-2 rounded-full shadow-md transition transform active:scale-95 cursor-pointer border border-amber-200"
        >
          Sign In
        </button>
      </nav>
    </div>

    <!-- Halaman Penuh Profil & Pengaturan (macOS Frosted Glass Window) -->
    <UserProfileModal
      :show="showProfileModal"
      :user="user"
      @updated="handleProfileUpdated"
      @close="showProfileModal = false"
    />
    <ChangePasswordModal
      :show="showSettingModal"
      @close="showSettingModal = false"
    />
  </header>
</template>
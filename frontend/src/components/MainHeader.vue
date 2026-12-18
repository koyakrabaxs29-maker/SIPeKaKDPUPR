<script setup>
import { clearAuthSession } from "../utils/authSession.js";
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
import { isOultraThreatHunterUserOultra29 } from "../modules/threat-hunter/threatHunterSession"; // [Oultra29]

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
const isThreatHunterUser = computed(() => isOultraThreatHunterUserOultra29(user.value)); // [Oultra29]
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
  clearAuthSession();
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
      !isScrolled && (isActive('/') || isActive('/home') || isActive('/dashboard') || isActive('/dashboard'))
        ? 'bg-transparent border-b border-transparent shadow-none'
        : (isActive('/dashboard') ? 'bg-transparent backdrop-blur-none border-0 shadow-none' : 'bg-white/80 backdrop-blur-md border-b border-slate-200/70 shadow-none'),
    ]"
  >
    <!-- Garis Aksen Tipis Emas-Matahari & Air -->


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
              'px-3.5 py-1.5 text-sm md:text-[15px] font-bold border-0 transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/') || isActive('/home') || isActive('/dashboard')
                ? 'text-blue-700 bg-transparent border-0 font-extrabold'
                : 'text-slate-700 hover:text-blue-700 bg-transparent border-0',
            ]"
          >
            Dashboard
          </button>

          <button
            @click="router.push('/kegiatan')"
            :class="[
              'px-3.5 py-1.5 text-sm md:text-[15px] font-bold border-0 transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/kegiatan')
                ? 'text-blue-700 bg-transparent border-0 font-extrabold'
                : 'text-slate-700 hover:text-blue-700 bg-transparent border-0',
            ]"
          >
            Kegiatan
          </button>

          <button
            @click="router.push('/pembayaran')"
            :class="[
              'px-3.5 py-1.5 text-sm md:text-[15px] font-bold border-0 transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/pembayaran')
                ? 'text-blue-700 bg-transparent border-0 font-extrabold'
                : 'text-slate-700 hover:text-blue-700 bg-transparent border-0',
            ]"
          >
            Pembayaran
          </button>

          <button
            @click="router.push('/squad')"
            :class="[
              'px-3.5 py-1.5 text-sm md:text-[15px] font-bold border-0 transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/squad')
                ? 'text-blue-700 bg-transparent border-0 font-extrabold'
                : 'text-slate-700 hover:text-blue-700 bg-transparent border-0',
            ]"
          >
            Personil
          </button>

          <button
            v-if="isThreatHunterUser"
            @click="router.push('/log-access')"
            data-nav-log-access="Oultra29"
            :class="[
              'px-3.5 py-1.5 text-sm md:text-[15px] font-bold border-0 transition-all duration-200 cursor-pointer whitespace-nowrap',
              isActive('/log-access')
                ? 'text-blue-700 bg-transparent border-0 font-extrabold'
                : 'text-slate-700 hover:text-blue-700 bg-transparent border-0',
            ]"
          >
            Logs
          </button>
        </div>

        <!-- Akun Pengguna / Sign In -->
        <div
          v-if="user"
          class="relative user-dropdown-container ml-2 pl-2.5 border-l border-white/25 shrink-0"
        >
          <button
            @click="toggleDropdown"
            class="border-0 ring-0 bg-transparent hover:bg-transparent focus:bg-transparent shadow-none flex items-center space-x-2.5 px-3 py-1.5 border text-slate-900 text-sm md:text-[15px] font-bold transition cursor-pointer"
          >
            <img
              :src="userAvatarUrl"
              @error="handleAvatarError"
              alt="Avatar"
              class="w-6 h-6 object-cover border border-amber-300 bg-transparent shrink-0"
            />
            <span class="max-w-[240px] truncate text-sm md:text-[15px] font-bold">{{
              user.nama_lengkap || user.username
            }}</span>
            <svg
              class="w-3.5 h-3.5 text-slate-600 transition-transform duration-200"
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
          <div v-if="showDropdown" data-profile-dropdown="Oultra29" class="absolute right-0 mt-3 w-72 sm:w-80 rounded-2xl bg-white border border-slate-200 border-t-4 border-t-sky-600 shadow-xl shadow-slate-900/15 py-2.5 z-50 text-slate-900">
            <div class="px-4 py-3 border-b border-sky-100 bg-sky-50/50">
              <p class="text-sm sm:text-[15px] font-bold text-slate-900 truncate">
                {{ user.nama_lengkap || user.username }}
              </p>
              <p class="text-xs text-slate-600 font-mono font-semibold mt-1">
                NIP: {{ user.nip || "-" }}
              </p>
              <p class="text-xs font-semibold text-sky-800 truncate mt-1">
                {{ activeUserSotkLabel }}
              </p>
            </div>

            <button
              @click="openProfil"
              class="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none ring-0 w-full flex items-center space-x-2.5 px-4 py-3 text-sm font-semibold text-slate-800 bg-transparent hover:bg-sky-50/70 hover:text-teal-950 transition text-left cursor-pointer"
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
              class="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none ring-0 w-full flex items-center space-x-2.5 px-4 py-3 text-sm font-semibold text-slate-800 bg-transparent hover:bg-sky-50/70 hover:text-amber-900 transition text-left cursor-pointer"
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
              class="bg-transparent hover:bg-transparent active:bg-transparent focus:bg-transparent shadow-none ring-0 w-full flex items-center space-x-2.5 px-4 py-3 text-sm font-bold text-rose-700 hover:text-rose-800 bg-transparent hover:bg-rose-50/70 transition text-left cursor-pointer"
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
          class="border-0 ring-0 bg-transparent hover:bg-transparent focus:bg-transparent shadow-none ml-3 shrink-0 text-teal-950 font-bold text-sm md:text-[15px] tracking-wide px-5 py-2 transition transform active:scale-95 cursor-pointer border-0"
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

<style scoped>



/* === OULTRA29_ONLY_ACCOUNT_CHIP_BORDER === */
header nav a,
header nav button,
header nav .router-link-active,
header nav .router-link-exact-active,
header nav a:hover,
header nav a:active,
header nav a:focus,
header nav button:hover,
header nav button:active,
header nav button:focus,
nav a,
nav button {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: none !important;
  border-bottom: none !important;
  box-shadow: none !important;
  outline: none !important;
}

header nav a,
header nav button,
nav a,
nav button {
  color: #0F172A !important;
}

header nav a:hover,
header nav button:hover,
header nav a:active,
header nav button:active,
header nav .router-link-active,
header nav .router-link-exact-active,
header nav a[aria-current="page"],
header nav button[aria-current="page"] {
  color: #1D4ED8 !important;
}

header nav .router-link-active,
header nav .router-link-exact-active,
header nav a[aria-current="page"],
header nav button[aria-current="page"] {
  font-weight: 800 !important;
}

/* Border tipis & minimalis khusus pada tab/tombol Akun di kanan atas header */
header > div:last-child button,
header > div:last-child [role="button"],
header button:has(img),
header [role="button"]:has(img) {
  border: 1px solid #CBD5E1 !important;
  border-radius: 12px !important;
  background-color: #FFFFFF !important;
  box-shadow: none !important;
}

header > div:last-child button:hover,
header > div:last-child [role="button"]:hover,
header button:has(img):hover,
header [role="button"]:has(img):hover {
  border-color: #1D4ED8 !important;
  background-color: #FFFFFF !important;
  box-shadow: none !important;
}
/* === OULTRA29_NO_NAV_MENU_BORDER === */
header nav a,
header nav button,
header nav [role="button"],
header nav .router-link-active,
header nav .router-link-exact-active,
header nav a:hover,
header nav a:active,
header nav a:focus,
header nav a:focus-visible,
header nav button:hover,
header nav button:active,
header nav button:focus,
header nav button:focus-visible,
nav a,
nav button,
nav [role="button"],
nav .router-link-active,
nav .router-link-exact-active,
nav a:hover,
nav a:active,
nav a:focus,
nav a:focus-visible,
nav button:hover,
nav button:active,
nav button:focus,
nav button:focus-visible {
  border: none !important;
  border-width: 0 !important;
  border-color: transparent !important;
  border-top: none !important;
  border-right: none !important;
  border-bottom: none !important;
  border-left: none !important;
  outline: none !important;
  --tw-ring-shadow: 0 0 #0000 !important;
  --tw-ring-offset-shadow: 0 0 #0000 !important;
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}

header nav a,
header nav button,
header nav [role="button"],
nav a,
nav button,
nav [role="button"] {
  color: #0F172A !important;
}

header nav a:hover,
header nav button:hover,
header nav [role="button"]:hover,
header nav a:active,
header nav button:active,
header nav .router-link-active,
header nav .router-link-exact-active,
header nav a[aria-current="page"],
header nav button[aria-current="page"],
nav a:hover,
nav button:hover,
nav a:active,
nav button:active,
nav .router-link-active,
nav .router-link-exact-active,
nav a[aria-current="page"],
nav button[aria-current="page"] {
  color: #1D4ED8 !important;
}

header nav .router-link-active,
header nav .router-link-exact-active,
header nav a[aria-current="page"],
header nav button[aria-current="page"],
nav .router-link-active,
nav .router-link-exact-active,
nav a[aria-current="page"],
nav button[aria-current="page"] {
  font-weight: 800 !important;
}
/* === OULTRA29_NAV_MENU_ZERO_BORDER === */
header nav > div:first-child button,
header nav > div:first-child button:hover,
header nav > div:first-child button:focus,
header nav > div:first-child button:active {
  border: none !important;
  border-width: 0 !important;
  border-color: transparent !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
}
/* === OULTRA29_HEADER_FONT_SIZE === */
header nav > div:first-child button,
header nav > div:first-child a {
  font-size: 15px !important;
  font-weight: 700 !important;
}

header button:has(img),
header [role="button"]:has(img) {
  font-size: 15px !important;
  font-weight: 700 !important;
}

/* === OULTRA29_PROFILE_DROPDOWN_CARD === */
[data-profile-dropdown="Oultra29"],
header .user-dropdown-container > div:last-child {
  background-color: #FFFFFF !important;
  background-image: none !important;
  backdrop-filter: none !important;
  border: 1px solid #CBD5E1 !important;
  border-top: 4px solid #0284C7 !important;
  border-radius: 16px !important;
  margin-top: 12px !important;
  width: 300px !important;
  box-shadow: 0 18px 38px rgba(15, 23, 42, 0.14) !important;
}

header .user-dropdown-container > div:last-child button {
  background-color: #FFFFFF !important;
  background-image: none !important;
  font-size: 14px !important;
  padding-top: 11px !important;
  padding-bottom: 11px !important;
  border-left: 3px solid transparent !important;
}

header .user-dropdown-container > div:last-child button:hover {
  background-color: #F0F9FF !important;
  border-left-color: #0284C7 !important;
}
</style>



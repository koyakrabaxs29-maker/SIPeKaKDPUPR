<!-- [Oultra29] Top Navbar & Account Menu Threat Hunter -->
<script setup>
defineProps({
  summaryOnly: { type: Boolean, default: false },
  accountDropdownOpen: { type: Boolean, default: false },
});

const emit = defineEmits([
  "navigate-dashboard",
  "navigate-logs",
  "toggle-dropdown",
  "open-profile",
  "open-settings",
  "logout",
]);

const accountMenuRef = defineModel("accountMenuRef", { default: null });
</script>

<template>
  <header
    aria-label="Oultra Threat Hunter Console Navbar"
    class="no-print w-full rounded-none bg-[#070c18]/95 border-y border-emerald-500/25 py-4 shadow-lg"
  >
    <div class="hc-container flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5 font-mono select-none">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 28 28"
          class="w-8 h-8 sm:w-9 sm:h-9 text-emerald-400 shrink-0 drop-shadow-[0_0_8px_rgba(52,211,153,0.35)]"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5"
            stroke="currentColor"
            stroke-width="1.85"
            class="fill-emerald-500/10"
          />
          <circle
            cx="14"
            cy="14"
            r="5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-dasharray="2 2"
          />
          <line
            x1="14"
            y1="6"
            x2="14"
            y2="9"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <line
            x1="14"
            y1="19"
            x2="14"
            y2="22"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <line
            x1="6"
            y1="14"
            x2="9"
            y2="14"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <line
            x1="19"
            y1="14"
            x2="22"
            y2="14"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <circle cx="14" cy="14" r="2.3" class="fill-emerald-400" />
        </svg>
        <div class="flex items-center gap-2">
          <span
            class="text-lg sm:text-xl font-extrabold tracking-widest text-emerald-300"
            >The_HUNTER|29</span
          >
        </div>
      </div>

      <nav
        aria-label="Primary Console Navigation"
        class="flex flex-wrap items-center gap-2 font-mono"
      >
        <button
          type="button"
          @click="emit('navigate-dashboard')"
          :class="[
            'hc-btn px-4 py-2 text-md font-bold transition cursor-pointer',
            summaryOnly ? 'hc-btn-active' : '',
          ]"
        >
          Home
        </button>
        <button
          type="button"
          @click="emit('navigate-logs')"
          :class="[
            'hc-btn px-4 py-2 text-md font-bold transition cursor-pointer',
            !summaryOnly ? 'hc-btn-active' : '',
          ]"
        >
          Log Access
        </button>

        <div ref="accountMenuRef" class="relative inline-block">
          <button
            type="button"
            @click.stop="emit('toggle-dropdown')"
            :aria-expanded="accountDropdownOpen"
            aria-haspopup="menu"
            class="hc-btn inline-flex items-center gap-1.5 px-4 py-2 text-md font-bold transition cursor-pointer"
          >
            <span>Account</span>
            <span class="text-[10px] opacity-80">{{
              accountDropdownOpen ? "▲" : "▼"
            }}</span>
          </button>

          <div
            v-if="accountDropdownOpen"
            role="menu"
            @click.stop
            style="background-color: #07111d"
            class="absolute right-0 top-[calc(100%+15px)] w-72 rounded-b-xl rounded-tl-xl bg-[#07111d] border border-emerald-500/35 shadow-2xl p-2 z-50 text-left font-mono space-y-1"
          >
            <button
              type="button"
              role="menuitem"
              @click="emit('open-profile')"
              style="background-color: #0b1929"
              class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm bg-[#0b1929] text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-300 border border-slate-800/80 hover:border-emerald-500/30 transition cursor-pointer"
            >
              <span>&gt; Profile</span>
              <span class="text-[11px] text-emerald-400/70">ACCOUNT</span>
            </button>
            <button
              type="button"
              role="menuitem"
              @click="emit('open-settings')"
              style="background-color: #0b1929"
              class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm bg-[#0b1929] text-cyan-300 hover:bg-cyan-500/15 hover:text-cyan-200 border border-slate-800/80 hover:border-cyan-500/30 transition cursor-pointer"
            >
              <span>&gt; Settings</span>
              <span class="text-[11px] text-cyan-400/70">CONFIG</span>
            </button>
            <div class="my-1.5 border-t border-slate-800"></div>
            <button
              type="button"
              role="menuitem"
              @click="emit('logout')"
              style="background-color: #160c14"
              class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-bold bg-[#160c14] text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 border border-rose-500/20 hover:border-rose-500/40 transition cursor-pointer"
            >
              <span>&gt; Logout</span>
              <span class="text-[11px] text-rose-400/70">SESSION</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  </header>
</template>

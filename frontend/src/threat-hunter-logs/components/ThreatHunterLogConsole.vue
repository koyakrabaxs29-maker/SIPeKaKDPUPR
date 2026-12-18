<!-- [Oultra29] Filter Console & Tabel Log Lengkap Threat Hunter -->
<script setup>
defineProps({
  logs: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  errorMsg: { type: String, default: "" },
  formatWaktu: { type: Function, required: true },
  badgeStatus: { type: Function, required: true },
  trEn: { type: Function, required: true },
  formatDescription: { type: Function, required: true },
  resolveAccessLocation: { type: Function, required: true },
});

const activeFilter = defineModel("activeFilter", { default: "ALL" });
const searchQuery = defineModel("searchQuery", { default: "" });

const emit = defineEmits(["filter-change", "search-change"]);
</script>

<template>
  <!-- 3. Full-Screen Panel Filter & Pencarian -->
  <div
    class="no-print w-full rounded-none bg-[#070c18] border-y border-slate-800 mt-6 py-4 shadow-lg font-mono"
  >
    <div
      class="hc-container flex flex-col md:flex-row md:items-center justify-between gap-3"
    >
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in [
            { key: 'ALL', label: 'All Logs' },
            { key: 'SUCCESS', label: 'Login Successful' },
            { key: 'ILLEGAL', label: 'Illegal/Forced Access' },
            { key: 'FAILED', label: 'Login Failed' },
          ]"
          :key="tab.key"
          type="button"
          @click="
            activeFilter = tab.key;
            emit('filter-change');
          "
          :class="[
            'hc-btn px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
            activeFilter === tab.key ? 'hc-btn-active' : '',
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="flex items-center gap-2 w-full md:w-96">
        <input
          v-model="searchQuery"
          @keyup.enter="emit('search-change')"
          type="text"
          placeholder="Search for NIP, Name, IP, Access Location..."
          class="w-full px-3.5 py-2 rounded-xl bg-[#030711] border border-slate-800 focus:border-emerald-400 focus:outline-none text-xs text-emerald-200 placeholder-slate-500"
        />
        <button
          type="button"
          @click="emit('search-change')"
          class="hc-btn hc-btn-active px-4 py-2 text-xs font-bold shrink-0 transition cursor-pointer"
        >
          Search
        </button>
      </div>
    </div>
  </div>

  <!-- Pesan Error Jika Ada -->
  <div v-if="errorMsg" class="hc-container mt-4">
    <div
      class="rounded-xl bg-rose-950/80 border border-rose-500/40 px-4 py-3 font-mono text-xs font-bold text-rose-200"
    >
      {{ errorMsg }}
    </div>
  </div>

  <!-- 4. Full-Screen Tabel Log Access & Pelacakan IP + Access Location -->
  <div
    class="w-full rounded-none bg-[#070c18] border-b border-slate-800 shadow-2xl font-mono"
  >
    <div class="hc-container py-3">
      <div class="overflow-x-auto">
        <table class="hc-table w-full text-left border-collapse">
          <thead>
            <tr
              class="bg-[#030710] border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-emerald-300"
            >
              <th class="py-3.5 px-4 w-[13%]">Time</th>
              <th class="py-3.5 px-4 w-[11%]">Status</th>
              <th class="py-3.5 px-4 w-[15%]">User / Target NIP</th>
              <th class="py-3.5 px-4 w-[10%]">Device IP</th>
              <th class="py-3.5 px-4 w-[10%]">User IP</th>
              <th class="py-3.5 px-4 w-[11%]">Network IP</th>
              <th class="py-3.5 px-4 w-[16%]">Access Location</th>
              <th class="py-3.5 px-4 w-[14%]">Device &amp; Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80 text-xs">
            <tr v-if="loading">
              <td colspan="8" class="py-12 text-center text-emerald-300/80">
                Loading Access Log Data From the Server...
              </td>
            </tr>
            <tr v-else-if="logs.length === 0">
              <td colspan="8" class="py-12 text-center text-slate-500">
                No Access Log records match the current filter.
              </td>
            </tr>
            <tr
              v-else
              v-for="item in logs"
              :key="item.id"
              :class="
                item.is_illegal
                  ? 'bg-rose-950/25 hover:bg-rose-950/40'
                  : 'hover:bg-[#0b1222]'
              "
              class="transition"
            >
              <td
                class="py-3.5 px-4 whitespace-nowrap text-[11px] text-slate-400"
              >
                {{ trEn(formatWaktu(item.created_at)) }}
              </td>
              <td class="py-3.5 px-4 whitespace-nowrap">
                <span
                  :class="badgeStatus(item).cls"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold"
                >
                  <span
                    :class="badgeStatus(item).dot"
                    class="w-1.5 h-1.5 rounded-full"
                  ></span>
                  <span>{{ badgeStatus(item).label }}</span>
                </span>
              </td>
              <td class="py-3.5 px-4 break-words">
                <div class="font-bold text-white">
                  {{
                    item.nama_lengkap ||
                    (item.nip ? ("NIP: " + item.nip) : "Anonymous / Unknown")
                  }}
                </div>
                <div class="text-[11px] text-cyan-300 mt-0.5">
                  {{ item.nip ? ("NIP. " + item.nip) : "No Identity" }}
                  <span v-if="item.role_key" class="ml-1.5 text-slate-500"
                    >({{ trEn(item.role_key) }})</span
                  >
                </div>
              </td>
              <td
                class="py-3.5 px-4 text-[11px] text-slate-300 break-words"
              >
                {{ trEn(item.ip_perangkat || "-") }}
              </td>
              <td
                class="py-3.5 px-4 text-[11px] font-bold text-emerald-300 break-words"
              >
                {{ trEn(item.ip_pengguna || "-") }}
              </td>
              <td
                class="py-3.5 px-4 text-[11px] text-cyan-300/90 break-words"
              >
                {{ trEn(item.ip_jaringan || "-") }}
              </td>
              <td
                class="py-3.5 px-4 text-[11px] font-semibold text-amber-300 break-words"
              >
                {{ resolveAccessLocation(item) }}
              </td>
              <td class="py-3.5 px-4 break-words">
                <div class="font-bold text-slate-200">
                  {{ trEn(item.device_info || "-") }}
                </div>
                <div class="text-[11px] text-slate-400 mt-0.5">
                  {{ trEn(formatDescription(item.keterangan)) }}
                  <span
                    v-if="item.endpoint"
                    class="text-[10px] text-emerald-400/80 block mt-0.5"
                  >
                    [{{ trEn(item.method) }} {{ trEn(item.endpoint) }}]
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
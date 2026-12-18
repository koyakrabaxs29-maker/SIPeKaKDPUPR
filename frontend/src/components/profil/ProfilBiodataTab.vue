<!--
  Tab Informasi Biodata Pegawai (Mode Baca & Edit)
  SIPeKaK DPUPR - Kabupaten Karimun
  Developer ID / Signature: Oultra29
-->
<script setup>
defineProps({
  profil: { type: Object, required: true },
  formEdit: { type: Object, required: true },
  namaTampil: { type: String, required: true },
  whatsappTampil: { type: String, required: true },
  isEditing: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(["mulai-edit", "batal-edit", "simpan-biodata"]);
</script>

<template>
  <div data-developer-id="Oultra29" class="space-y-5 font-normal">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-100"
    >
      <div>
        <h3 class="text-base font-semibold text-slate-900">
          Detail Informasi Pegawai
        </h3>
        <p class="text-xs font-normal text-slate-800 mt-0.5 leading-relaxed">
          Data identitas akun pengguna yang terhubung dengan sistem SIPeKaK.
        </p>
      </div>

      <button
        v-if="!isEditing"
        type="button"
        @click="emit('mulai-edit')"
        class="px-4 py-2 rounded-xl bg-white hover:bg-sky-50 text-slate-900 text-xs font-normal border border-sky-300 shadow-2xs transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
      >
        <svg
          class="w-3.5 h-3.5 text-blue-700"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        <span>EDIT PROFIL</span>
      </button>
    </div>

    <div v-if="!isEditing" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div
        class="sm:col-span-2 p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <p
          class="text-[11px] text-blue-800 uppercase tracking-wider font-semibold"
        >
          Nama Lengkap
        </p>
        <p class="text-sm font-normal text-slate-900 mt-1 leading-relaxed">
          {{ namaTampil }}
        </p>
      </div>

      <div
        class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <p
          class="text-[11px] text-blue-800 uppercase tracking-wider font-semibold"
        >
          Nomor Induk Pegawai (NIP)
        </p>
        <p class="text-sm font-mono font-normal text-sky-800 mt-1">
          {{ profil.nip || "-" }}
        </p>
      </div>

      <div
        class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <p
          class="text-[11px] text-blue-800 uppercase tracking-wider font-semibold"
        >
          Nomor WhatsApp
        </p>
        <p class="text-sm font-mono font-normal text-slate-900 mt-1">
          {{ whatsappTampil }}
        </p>
      </div>

      <div
        class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <p
          class="text-[11px] text-blue-800 uppercase tracking-wider font-semibold"
        >
          Jabatan
        </p>
        <p class="text-sm font-normal text-slate-900 mt-1 leading-relaxed">
          {{ profil.jabatan || "-" }}
        </p>
      </div>

      <div
        class="p-4 rounded-2xl bg-white border border-sky-200/80 shadow-2xs"
      >
        <p
          class="text-[11px] text-blue-800 uppercase tracking-wider font-semibold"
        >
          Alamat Email
        </p>
        <p class="text-sm font-normal text-slate-900 mt-1 leading-relaxed">
          {{ profil.email || "-" }}
        </p>
      </div>
    </div>

    <form v-else @submit.prevent="emit('simpan-biodata')" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label
            class="block text-[11px] font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
          >
            Nama Lengkap
          </label>
          <input
            v-model="formEdit.nama_lengkap"
            type="text"
            placeholder="Masukkan nama lengkap beserta gelar"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm font-normal text-slate-900"
          />
        </div>

        <div>
          <label
            class="block text-[11px] font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
          >
            Nomor Induk Pegawai (NIP)
          </label>
          <input
            v-model="formEdit.nip"
            type="text"
            placeholder="1980xxxxxxxxxxxxxx"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm font-mono font-normal text-sky-800"
          />
        </div>

        <div>
          <label
            class="block text-[11px] font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
          >
            Nomor WhatsApp
          </label>
          <input
            v-model="formEdit.whatsapp"
            type="text"
            placeholder="0812xxxxxxxx"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm font-mono font-normal text-slate-900"
          />
        </div>

        <div>
          <label
            class="block text-[11px] font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
          >
            Jabatan
          </label>
          <input
            v-model="formEdit.jabatan"
            type="text"
            placeholder="Jabatan pada DPUPR"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm font-normal text-slate-900"
          />
        </div>

        <div>
          <label
            class="block text-[11px] font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
          >
            Alamat Email
          </label>
          <input
            v-model="formEdit.email"
            type="email"
            placeholder="nama@karimunkab.go.id"
            class="w-full px-4 py-2.5 rounded-xl bg-white border border-sky-200 focus:border-blue-600 focus:outline-none text-sm font-normal text-slate-900"
          />
        </div>
      </div>

      <div
        class="pt-3 flex items-center justify-end gap-2.5 border-t border-sky-100"
      >
        <button
          type="button"
          @click="emit('batal-edit')"
          class="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-slate-900 text-xs font-normal border border-sky-200 transition cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2 rounded-xl bg-white hover:bg-sky-50 text-slate-900 text-xs font-normal border border-sky-300 shadow-2xs transition cursor-pointer disabled:opacity-60"
        >
          {{ saving ? "Menyimpan..." : "Simpan Perubahan" }}
        </button>
      </div>
    </form>
  </div>
</template>

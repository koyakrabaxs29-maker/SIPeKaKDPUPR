<script setup>
/**
- Form Bagian I: Data Penanggungjawab Kegiatan (Layout Kompak Desktop)
- Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */
defineProps({
  formData: { type: Object, required: true },
  daftarSquad: { type: Array, default: () => [] }
})
defineEmits(['pilih-pakpa', 'pilih-ppk', 'pilih-pptk', 'pilih-bendahara', 'pilih-ppk-keuangan'])
</script>

<template>
  <div data-developer-id="Oultra29" class="rounded-2xl bg-white/95 backdrop-blur-xl p-4 sm:p-5 border border-cyan-200/90 shadow-[0_8px_22px_rgba(6,182,212,0.07)] space-y-3 text-teal-950">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-cyan-100 pb-2 gap-1.5">
      <h3 class="text-xs sm:text-sm font-normal text-teal-950 uppercase tracking-wide">
        I. Data Penanggungjawab Kegiatan
      </h3>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <!-- PA / KPA -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama PA/KPA *</label>
        <select
          v-model="formData.nama_pa_kpa"
          @change="$emit('pilih-pakpa')"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">-- Pilih Nama PA/KPA --</option>
          <option v-for="p in daftarSquad" :key="p.id" :value="p.nama_lengkap">
            {{ p.nama_lengkap }}
          </option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP PA/KPA (Otomatis)</label>
        <input
          v-model="formData.nip_pa_kpa"
          type="text"
          placeholder="NIP otomatis terisi..."
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <!-- PPK -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama PPK *</label>
        <select
          v-model="formData.nama_ppk"
          @change="$emit('pilih-ppk')"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">-- Pilih Nama PPK --</option>
          <option v-for="p in daftarSquad" :key="p.id" :value="p.nama_lengkap">
            {{ p.nama_lengkap }}
          </option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP PPK (Otomatis)</label>
        <input
          v-model="formData.nip_ppk"
          type="text"
          placeholder="NIP otomatis terisi..."
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <!-- PPTK -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama PPTK *</label>
        <select
          v-model="formData.nama_pptk"
          @change="$emit('pilih-pptk')"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">-- Pilih Nama PPTK --</option>
          <option v-for="p in daftarSquad" :key="p.id" :value="p.nama_lengkap">
            {{ p.nama_lengkap }}
          </option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP PPTK (Otomatis)</label>
        <input
          v-model="formData.nip_pptk"
          type="text"
          placeholder="NIP otomatis terisi..."
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <!-- Bendahara -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama Bendahara *</label>
        <select
          v-model="formData.nama_bendahara"
          @change="$emit('pilih-bendahara')"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">-- Pilih Nama Bendahara --</option>
          <option v-for="p in daftarSquad" :key="p.id" :value="p.nama_lengkap">
            {{ p.nama_lengkap }}
          </option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP Bendahara (Otomatis)</label>
        <input
          v-model="formData.nip_bendahara"
          type="text"
          placeholder="NIP otomatis terisi..."
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <!-- Pejabat Penatausahaan Keuangan (PPK) - Penandatangan Lembar Check Dokumen -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Pejabat Penatausahaan Keuangan (PPK) *</label>
        <select
          v-model="formData.nama_ppk_keuangan"
          @change="$emit('pilih-ppk-keuangan')"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-normal text-teal-950 focus:border-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">-- Pilih Nama PPK Keuangan --</option>
          <option v-for="p in daftarSquad" :key="p.id" :value="p.nama_lengkap">
            {{ p.nama_lengkap }}
          </option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NIP PPK Keuangan (Otomatis)</label>
        <input
          v-model="formData.nip_ppk_keuangan"
          type="text"
          placeholder="NIP otomatis terisi..."
          class="w-full bg-cyan-50/50 border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-normal text-teal-950 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <!-- SK & Pemberi Tugas -->
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Pemberi Tugas PPK</label>
        <input
          v-model="formData.pemberi_tugas_ppk"
          type="text"
          placeholder="Jabatan pemberi tugas PPK"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor dan Tanggal SK PPK</label>
        <input
          v-model="formData.sk_ppk"
          type="text"
          placeholder="Contoh: Nomor ... Tanggal ..."
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Pemberi Tugas PPTK</label>
        <input
          v-model="formData.pemberi_tugas_pptk"
          type="text"
          placeholder="Jabatan pemberi tugas PPTK"
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor dan Tanggal SK PPTK</label>
        <input
          v-model="formData.sk_pptk"
          type="text"
          placeholder="Contoh: Nomor ... Tanggal ..."
          class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>
    </div>
  </div>
</template>


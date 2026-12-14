<script setup>
/**
- Form Bagian IV: Data Penyedia Jasa (Layout Kompak Desktop)
- Tema Segar Sumber Daya Air (Frosted Aqua Glass, Zero Navy Blue)
- Developer ID / Signature: Oultra29
 */
defineProps({ formData: { type: Object, required: true } })
</script>

<template>
  <div data-developer-id="Oultra29" class="rounded-2xl bg-white/95 backdrop-blur-xl p-4 sm:p-5 border border-cyan-200/90 shadow-[0_8px_22px_rgba(6,182,212,0.07)] space-y-3 text-teal-950">
    <h3 class="text-xs sm:text-sm font-normal text-teal-950 border-b border-cyan-100 pb-2 uppercase tracking-wide">
      IV. Data Penyedia Jasa
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Penyedia Jasa (CV/PT/FIRMA)</label>
        <input v-model="formData.nama_perusahaan" type="text" placeholder="Contoh: CV. ALVA SEMBILAN" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama Penanggungjawab</label>
        <input v-model="formData.nama_direktur" type="text" placeholder="Nama penanggungjawab" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Jabatan</label>
        <select v-model="formData.jabatan_penyedia" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none cursor-pointer">
          <option value="Direktur">Direktur</option>
          <option value="Wakil Direktur">Wakil Direktur</option>
          <option value="Direktur Cabang">Direktur Cabang</option>
          <option value="Komisaris">Komisaris</option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">NPWP</label>
        <input v-model="formData.npwp" type="text" placeholder="Nomor NPWP" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-teal-600 focus:outline-none" />
      </div>

      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Alamat Perusahaan</label>
        <input v-model="formData.alamat_penyedia" type="text" placeholder="Alamat lengkap perusahaan" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama Bank</label>
        <input v-model="formData.nama_bank" type="text" placeholder="Nama Bank" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor Rekening</label>
        <input v-model="formData.nomor_rekening" type="text" placeholder="Nomor Rekening" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:border-teal-600 focus:outline-none" />
      </div>

      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Dasar Perusahaan</label>
        <select v-model="formData.dasar_perusahaan" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none cursor-pointer">
          <option value="Akta Pendirian">Akta Pendirian</option>
          <option value="Akta Perubahan">Akta Perubahan</option>
        </select>
      </div>
      <div>
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nama Notaris</label>
        <input v-model="formData.nama_notaris" type="text" placeholder="Nama Notaris" class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
      <div class="sm:col-span-2">
        <label class="block font-normal text-slate-900 mb-1 uppercase text-[10.5px]">Nomor dan Tanggal Akta</label>
        <input v-model="formData.nomor_tanggal_akta" type="text" placeholder="Contoh: Nomor ... Tanggal ..." class="w-full bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none" />
      </div>
    </div>
  </div>
</template>

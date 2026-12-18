<template>
  <div data-developer-id="Oultra29" class="w-full space-y-6 pb-12 font-sans">
    <!-- Banner Full-Bleed DPUPR Kabupaten Karimun (Fresh Ocean Teal - Aqua Cyan) -->
    <header
      class="sda-full-bleed relative overflow-hidden bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 text-white shadow-[0_12px_32px_rgba(13,148,136,0.22)] border-b border-cyan-300/40"
    >
      <div class="sda-inner py-7 sm:py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div class="flex items-center gap-2.5">
            <span class="px-3 py-0.5 bg-white/15 border border-white/30 text-cyan-100 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
              DPUPR Kab. Karimun
            </span>
            <span class="text-xs text-cyan-100/80 font-mono">Dev ID: Oultra29</span>
          </div>
          <h1 class="text-xl sm:text-2xl font-extrabold mt-2 text-white drop-shadow-xs">
            Manajemen Personil SDA Squad
          </h1>
          <p class="text-xs sm:text-sm text-cyan-50/95 mt-1 font-medium">
            Sistem Informasi Pengelolaan Kegiatan dan Keuangan Bidang Sumber Daya Air
          </p>
        </div>
        <button
          @click="openModal"
          class="px-5 py-3 bg-white text-teal-800 hover:bg-amber-50 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all duration-200 flex items-center gap-2 border border-amber-200 cursor-pointer shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-teal-600" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Tambah Personil
        </button>
      </div>
    </header>

    <!-- Main Container Full-Bleed -->
    <main class="sda-full-bleed bg-white/95 backdrop-blur-xl border-y border-cyan-200/90 shadow-[0_10px_30px_rgba(6,182,212,0.08)]">
      <!-- Toolbar Pencarian Instan -->
      <div class="bg-gradient-to-r from-teal-50/95 via-cyan-50/95 to-sky-50/95 border-b border-cyan-200/80">
        <div class="sda-inner py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div class="relative w-full sm:w-80">
            <input
              v-model="searchQuery"
              @input="fetchSquad"
              type="text"
              placeholder="Cari nama, NIP, atau jabatan..."
              class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2 pl-10 text-xs text-teal-950 placeholder-teal-600/50 focus:outline-none focus:border-teal-500 transition-all shadow-xs"
            />
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-teal-600/60 absolute left-3.5 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div class="text-xs text-teal-800 font-bold">
            Total Personil: <span class="text-amber-700 font-mono font-extrabold">{{ squadList.length }}</span>
          </div>
        </div>
      </div>

      <!-- Tabel Daftar Personil -->
      <div class="sda-inner py-2">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-cyan-50/60 text-teal-900 text-[11px] uppercase tracking-wider border-b-2 border-cyan-200/80 font-extrabold">
                <th class="p-4">Nama Lengkap &amp; NIP</th>
                <th class="p-4">Jabatan Struktural</th>
                <th class="p-4">Jabatan Kegiatan</th>
                <th class="p-4">No. HP</th>
                <th class="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-cyan-100 text-xs sm:text-sm text-teal-950">
              <tr v-if="loading" class="text-center">
                <td colspan="5" class="p-8 text-teal-700/75 italic">Memuat data SDA Squad...</td>
              </tr>
              <tr v-else-if="squadList.length === 0" class="text-center">
                <td colspan="5" class="p-8 text-teal-700/75 italic">Belum ada data personil yang terdaftar.</td>
              </tr>
              <tr v-for="person in squadList" :key="person.id" class="hover:bg-cyan-50/50 transition-colors">
                <td class="p-4">
                  <div class="font-extrabold text-teal-950">{{ person.nama_lengkap }}</div>
                  <div class="text-xs text-sky-700 font-mono font-bold mt-0.5">NIP: {{ person.nip }}</div>
                </td>
                <td class="p-4 text-teal-800">{{ person.jabatan_struktural }}</td>
                <td class="p-4">
                  <span class="px-2.5 py-1 bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold rounded-full">
                    {{ person.jabatan_kegiatan }}
                  </span>
                </td>
                <td class="p-4 text-teal-800 font-mono text-xs">{{ person.no_hp }}</td>
                <td class="p-4 text-center">
                  <button @click="deletePerson(person.id)" class="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-lg transition-all cursor-pointer">
                    Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Modal Form Tambah Personil -->
    <div v-if="showModal" @click.self="closeModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-teal-950/40 backdrop-blur-sm">
      <div class="bg-white/95 backdrop-blur-2xl border border-cyan-200 rounded-2xl overflow-hidden max-w-lg w-full shadow-[0_20px_50px_rgba(13,148,136,0.25)] text-teal-950">
        <div class="bg-gradient-to-r from-teal-700 via-cyan-600 to-sky-600 px-6 py-4 text-white flex justify-between items-center border-b border-cyan-300/40">
          <h2 class="text-sm font-extrabold uppercase tracking-wide">Tambah Personil SDA Squad</h2>
          <button @click="closeModal" class="text-cyan-100 hover:text-white text-lg font-bold cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="submitForm" class="p-6 space-y-4 text-xs">
          <div>
            <label class="block font-extrabold text-teal-900 uppercase text-[11px] mb-1">Nama Lengkap &amp; Gelar</label>
            <input v-model="form.nama_lengkap" type="text" required placeholder="Contoh: Ir. H. Ahmad, M.T." class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2.5 text-sm text-teal-950 focus:outline-none focus:border-teal-600" />
          </div>

          <div>
            <label class="block font-extrabold text-teal-900 uppercase text-[11px] mb-1">NIP</label>
            <input v-model="form.nip" type="text" required placeholder="Contoh: 197501012000031001" class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2.5 text-sm font-mono text-teal-950 focus:outline-none focus:border-teal-600" />
          </div>

          <div>
            <label class="block font-extrabold text-teal-900 uppercase text-[11px] mb-1">Jabatan Struktural</label>
            <input v-model="form.jabatan_struktural" type="text" required placeholder="Contoh: Kepala Bidang SDA" class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2.5 text-sm text-teal-950 focus:outline-none focus:border-teal-600" />
          </div>

          <div>
            <label class="block font-extrabold text-teal-900 uppercase text-[11px] mb-1">Jabatan Kegiatan</label>
            <input v-model="form.jabatan_kegiatan" type="text" placeholder="Contoh: Kuasa Pengguna Anggaran" class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2.5 text-sm text-teal-950 focus:outline-none focus:border-teal-600" />
          </div>

          <div>
            <label class="block font-extrabold text-teal-900 uppercase text-[11px] mb-1">Nomor HP / WhatsApp</label>
            <input v-model="form.no_hp" type="text" placeholder="Contoh: 081234567890" class="w-full bg-white border border-cyan-200 rounded-xl px-4 py-2.5 text-sm font-mono text-teal-950 focus:outline-none focus:border-teal-600" />
          </div>

          <div class="flex justify-end gap-2.5 pt-3 border-t border-cyan-100">
            <button type="button" @click="closeModal" class="px-4 py-2 bg-cyan-50 hover:bg-cyan-100 text-teal-900 border border-cyan-200 font-bold rounded-xl transition-all cursor-pointer">Batal</button>
            <button type="submit" class="px-5 py-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-extrabold rounded-xl shadow-xs transition-all cursor-pointer">Simpan Personil</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

/**
- SIPeKaK Bidang SDA - SDA Squad Frontend Component
- Developer ID: Oultra29
 */

const squadList = ref([])
const loading = ref(false)
const searchQuery = ref('')
const showModal = ref(false)

const emptyForm = () => ({
  nama_lengkap: '',
  nip: '',
  jabatan_struktural: '',
  jabatan_kegiatan: '',
  no_hp: ''
})

const form = ref(emptyForm())

const openModal = () => {
  form.value = emptyForm()
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  form.value = emptyForm()
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && showModal.value) {
    closeModal()
  }
}

const API_BASE = '/api/squad'

const getAuthHeaders = (extra = {}) => ({ 'X-Developer': 'Oultra29', ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}), ...extra });

const fetchSquad = async () => {
  try {
    loading.value = true
    const url = searchQuery.value ? `${API_BASE}?search=${encodeURIComponent(searchQuery.value)}` : API_BASE
    const res = await fetch(url, { headers: getAuthHeaders() })
    const json = await res.json()
    if (json.status === 'success') {
      squadList.value = json.data
    }
  } catch (err) {
    console.error('[Oultra29] Gagal mengambil data squad:', err)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(form.value)
    })
    const json = await res.json()
    if (json.status === 'success') {
      closeModal()
      fetchSquad()
    } else {
      alert('Gagal menambah personil: ' + json.message)
    }
  } catch (err) {
    console.error('[Oultra29] Gagal mengirim data:', err)
  }
}

const deletePerson = async (id) => {
  if (!confirm('Apakah Anda yakin ingin menghapus personil ini?')) return
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE', headers: getAuthHeaders() })
    const json = await res.json()
    if (json.status === 'success') {
      fetchSquad()
    }
  } catch (err) {
    console.error('[Oultra29] Gagal menghapus personil:', err)
  }
}

onMounted(() => {
  fetchSquad()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
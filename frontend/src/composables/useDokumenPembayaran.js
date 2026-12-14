/**
 * Composable Dokumen & Template Pembayaran - SIKK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { ref, computed, watch } from 'vue'

export function useDokumenPembayaran(formDataRef = null) {
  // Daftar template dokumen lengkap dengan properti title, name, dan label agar terbaca oleh grid banner
  const dokumenList = ref([
  {
    id: 'bast',
    kode: 'BAST I',
    title: 'BERITA ACARA SERAH TERIMA I',
    name: 'BAST I',
    description: 'Berita Acara Serah Terima Pekerjaan Pertama (PHO)'
  },
  {
    id: 'bakp',
    kode: 'BAKP',
    title: 'BERITA ACARA KEMAJUAN PEKERJAAN',
    name: 'BAKP',
    description: 'Laporan Pemeriksaan Kemajuan Pekerjaan & Realisasi'
  },
  {
    id: 'bap',
    kode: 'BAP',
    title: 'BERITA ACARA PEMBAYARAN',
    name: 'BAP',
    description: 'Berita Acara Pembayaran Termin / Pencairan Dana'
  },
  {
    id: 'pemotongan',
    kode: 'BA POTONG VOL',
    title: 'BERITA ACARA PEMOTONGAN VOLUME (Jika Ada)',
    name: 'BA Pemotongan Volume',
    description: 'Berita Acara Penyesuaian / Pemotongan Volume Pekerjaan'
  },
  {
    id: 'checklist',
    kode: 'CHECKLIST',
    title: 'Check List Kelengkapan Dokumen',
    name: 'Check List Kelengkapan Dokumen',
    description: 'Daftar Periksa Kelengkapan Administrasi Berkas Pencairan'
  },
  {
    id: 'pajak',
    kode: 'PAJAK BT',
    title: 'PAJAK BT',
    name: 'PAJAK BT',
    description: 'Rincian & Perhitungan Pajak Belanja (PPN / PPh)'
  },
  {
    id: 'kwitansi',
    kode: 'KWITANSI BT',
    title: 'KWITANSI BT',
    name: 'KWITANSI BT',
    description: 'Kuitansi Resmi Pembayaran Belanja Bermaterai'
  },
  {
    id: 'bend4',
    kode: 'BEND 4 BT',
    title: 'BEND 4 BT',
    name: 'BEND 4 BT',
    description: 'Formulir Bend 4 Bukti Pengeluaran & Pertanggungjawaban'
  }
]);

  const activeDocId = ref('ringkasan')

  const docData = ref({
    nomor_surat: '',
    tanggal_surat: '',
    keterangan: ''
  })

  // Computed dokumen aktif yang aman
  const activeDoc = computed(() => {
    return dokumenList.value.find((d) => d.id === activeDocId.value) || dokumenList.value[0] || { id: 'ringkasan', title: 'Ringkasan', name: 'Ringkasan' }
  })

  const hasDokumen = computed(() => Array.isArray(dokumenList.value) && dokumenList.value.length > 0)

  const formatRupiah = (nilai) => {
    const angka = Number(nilai)
    if (isNaN(angka) || angka === 0) return 'Rp 0'
    return 'Rp ' + angka.toLocaleString('id-ID')
  }

  if (formDataRef) {
    watch(
      () => formDataRef?.kegiatan_id,
      (newId) => {
        if (newId) {
          console.log('[Oultra29] Memuat template dokumen untuk kegiatan ID:', newId)
        }
      },
      { immediate: true, deep: true }
    )
  }

  return {
    dokumenList,
    activeDocId,
    activeDoc,
    docData,
    hasDokumen,
    formatRupiah
  }
}
# BERITA ACARA USER ACCEPTANCE TESTING (UAT) & KEPATUHAN UU PDP
**Nama Aplikasi:** SIPeKaK (Sistem Informasi Pengendalian Kegiatan & Keuangan)
**Unit Pemilik Proses Bisnis:** Bidang Sumber Daya Air (SDA) - DPUPR Kabupaten Karimun
**Developer / Tim Teknis ID:** Oultra29
**Tanggal Pelaksanaan:** 27 November 2026

---

## BAGIAN I: USER ACCEPTANCE TESTING (UAT) OPERASIONAL

### 1. Skenario Uji Pemilik Proses Bisnis (Business Owner)
| Kode UAT | Peran Penguji (*Role*) | Skenario Pengujian Operasional | Kriteria Keberhasilan (*Acceptance Criteria*) | Hasil |
| :--- | :--- | :--- | :--- | :---: |
| **`UAT-01`** | **Kepala Bidang / KPA** (`ADMIN_KPA`) | Login dengan NIP + MFA, impor data DPA/RKA SIPD atau input paket manual, lalu menetapkan PPK dan PPTK. | Paket pekerjaan tampil di dashboard dengan pagu anggaran akurat dan penugasan PPK/PPTK tersimpan. | **[ ] Diterima** |
| **`UAT-02`** | **PPK / PPTK** (`PEJABAT_TEKNIS_KEUANGAN`) | Menunjuk Pengawas Lapangan pada paket pekerjaan yang ditugaskan, lalu memverifikasi laporan mingguan & foto lapangan. | Status laporan berubah menjadi terverifikasi dan kalkulasi progres kumulatif terbarui otomatis. | **[ ] Diterima** |
| **`UAT-03`** | **Bendahara / Keuangan** (`PEJABAT_TEKNIS_KEUANGAN`) | Mencatat realisasi pembayaran termin/uang muka berdasarkan progres fisik terverifikasi. | Nilai serapan anggaran dan persentase realisasi keuangan terhitung akurat dan menolak nominal melebihi pagu. | **[ ] Diterima** |
| **`UAT-04`** | **Pengawas Lapangan** (`PENGAWAS_STAF`) | Mengisi form laporan harian/mingguan, mengambil koordinat GPS lokasi pekerjaan, mengunggah foto dokumentasi, dan mencetak laporan. | Foto terunggah dengan validasi integritas SHA-256, koordinat GPS tercatat, dan dokumen cetak tampil rapi sesuai format dinas. | **[ ] Diterima** |
| **`UAT-05`** | **Seluruh Pengguna** | Mengakses menu Profil untuk memperbarui foto profil dan mengganti kata sandi secara mandiri. | Pembaruan profil berhasil disimpan dan sesi tetap aman tanpa mengekspos data pegawai lain. | **[ ] Diterima** |

---

## BAGIAN II: VERIFIKASI KEPATUHAN PELINDUNGAN DATA PRIBADI (UU NO. 27 TAHUN 2022)

### 1. Inventarisasi Data Pribadi yang Diproses
- **Jenis Data:** Data kepegawaian internal (Nama Lengkap, NIP, Jabatan Struktural/Kegiatan, Nomor Kontak/WhatsApp, Foto Profil, dan Kredensial Autentikasi).
- **Dasar Pemrosesan (Pasal 20 UU PDP):** Pemenuhan kewajiban hukum dan pelaksanaan tugas kedinasan/pelayanan publik di lingkungan Bidang SDA DPUPR Kabupaten Karimun.

### 2. Kontrol Teknis & Organisasional UU PDP
1. **Pemberitahuan & Persetujuan (*Notice & Consent* - Pasal 21 UU PDP):** Pengguna diberikan pemberitahuan penggunaan data kepegawaian dan lokasi GPS saat pelaporan lapangan untuk keperluan akuntabilitas pengendalian kegiatan fisik dan keuangan.
2. **Keamanan & Enkripsi Data Sensitif (Pasal 35 UU PDP):**
   - Kata sandi dan kredensial autentikasi disimpan menggunakan algoritma *one-way cryptographic hashing* (tidak pernah disimpan dalam teks biasa / *plaintext*).
   - Rahasia sesi (`JWT_SECRET`) divalidasi ketat dengan kebijakan *fail-closed* pada mode produksi dan transmisi dilindungi enkripsi TLS/HTTPS.
3. **Pembatasan Akses & Minimisasi Data (Pasal 16 & 36 UU PDP):**
   - Pengelolaan dan pembacaan direktori personel (`/api/squad`) dibatasi eksklusif untuk **Kuasa Pengguna Anggaran / Kepala Bidang (`ADMIN_KPA`)**.
   - Staf pengawas hanya dapat melihat data paket pekerjaan yang ditugaskan kepadanya (*least privilege*).
4. **Hak Subjek Data (Pasal 5–13 UU PDP):** Pegawai memiliki akses langsung melalui menu **Profil** untuk memeriksa, memperbarui keakuratan data profil, mengganti foto, dan memperbarui kata sandi.
5. **Jejak Audit (*Audit Logging* - Pasal 31 UU PDP):** Seluruh aktivitas pembuatan paket, verifikasi laporan, dan pencatatan pembayaran mencatat identitas NIP/ID aktor serta stempel waktu (*timestamp*).

---

## BAGIAN III: LEMBAR PENGESAHAN GO-LIVE
Dengan ditandatanganinya berita acara ini, pemilik proses bisnis menyatakan bahwa aplikasi **SIPeKaK** telah sesuai dengan kebutuhan operasional Bidang SDA DPUPR Kabupaten Karimun dan memenuhi standar pelindungan data pegawai untuk dioperasikan secara penuh (*Go-Live*).

- **Kepala Bidang SDA / Kuasa Pengguna Anggaran (KPA):** ___________________________
- **Pejabat Pembuat Komitmen (PPK) / PPTK:** ___________________________
- **Pengembang Sistem (ID: Oultra29):** ___________________________

### 3. Hasil Audit Teknis Otomatis UU PDP (`5/5 PATUH`)
- **`PDP-01` (Pasal 35):** Seluruh kata sandi pengguna di-hash satu arah menggunakan `bcrypt` (termasuk pembuatan akun baru via `userController.js` dan `authController.js`).
- **`PDP-02` (Pasal 36):** Endpoint direktori pegawai (`/api/squad`) dilindungi otorisasi berjenjang khusus `ADMIN_KPA`.
- **`PDP-03` (Pasal 16 & 35):** Fungsi sanitasi `sanitizeUserRecord` (`userController.js`) dan `formatUserResponse` (`authController.js`) memastikan kolom `password` tidak pernah disertakan pada respons JSON API.
- **`PDP-04` (Pasal 31):** Pencatatan stempel waktu dan identitas aktor aktif pada setiap transaksi data.
- **`PDP-05` (Pasal 5–13):** Modul pembaruan profil dan kredensial mandiri tersedia pada `ProfilView.vue`.

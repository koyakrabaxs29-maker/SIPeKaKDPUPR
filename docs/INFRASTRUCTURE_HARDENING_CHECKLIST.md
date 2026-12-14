# CHECKLIST KESIAPAN INFRASTRUKTUR & OPERASIONAL (SECURITY HARDENING)
**Aplikasi:** SIPeKaK (Sistem Informasi Pengendalian Kegiatan & Keuangan) - Bidang SDA DPUPR Kabupaten Karimun
**Developer / System Admin ID:** Oultra29
**Tanggal Verifikasi:** 27 November 2026

## 1. Pengamanan Konfigurasi & Penonaktifan Debug/Akun Bawaan
- [x] **Mode Produksi (`NODE_ENV=production`):** Ditetapkan di `deploy/ecosystem.config.cjs`; menonaktifkan *verbose stack trace* dan mengaktifkan validasi *fail-closed* `JWT_SECRET` minimal 24 karakter.
- [x] **Eliminasi Akun & Sandi Bawaan (*Default Password*):** Seluruh pembuatan akun baru wajib menggunakan *hashing* `bcrypt` dengan kata sandi acak kriptografis (`userController.js` & `authController.js`).
- [x] **Isolasi Port Internal:** Layanan API Node.js diikat ke antarmuka lokal `127.0.0.1:5001` sehingga tidak dapat diakses langsung dari jaringan publik tanpa melewati *reverse proxy*. Port selain `80` (redirect) dan `443` (HTTPS) ditutup pada firewall server.

## 2. SSL/TLS (HTTPS), Reverse Proxy & Web Application Firewall (WAF)
- [x] **Enkripsi Transport (HTTPS):** Konfigurasi `deploy/nginx-sipekak.conf` memaksa pengalihan HTTP -> HTTPS (`301`) menggunakan protokol `TLSv1.2` dan `TLSv1.3` serta header `Strict-Transport-Security` (HSTS).
- [x] **Aturan WAF & Rate Limiting:** Perlindungan berlapis pada Nginx memblokir *automated vulnerability scanner* (`sqlmap`, `nikto`, `nmap`), pola injeksi URI (`UNION SELECT`, `<script>`, *path traversal*), serta pembatasan frekuensi login (`5 req/menit`) dan API (`20 req/detik`).

## 3. Pencatatan Log (Audit Trail) & Pemulihan Bencana (Backup & Recovery)
- [x] **Audit Trail & Log Rotation:** PM2 merekam seluruh *audit log* aktivitas dan galat dengan stempel waktu ISO ke direktori `logs/` terpisah dari kode sumber.
- [x] **Backup Otomatis & Uji Integritas Recovery:** Skrip `deploy/backup-db.ps1` menjalankan pencadangan terkompresi PostgreSQL (`pg_dump -Fc`) beserta verifikasi daftar objek pemulihan (`pg_restore --list`) dan retensi otomatis 30 hari.

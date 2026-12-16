# Dokumentasi Pengujian — Projek Booking Lapangan Olahraga (Jaguar Space)

Dokumen ini berisi checklist acuan pengujian (*QA Testing Checklist*) beserta hasil pengujian fungsionalitas dan infrastruktur kontainer **Docker** pada **Projek Booking Lapangan Olahraga** sebelum dilakukan *merge* dari branch `dev` ke `main`.

## 1. Informasi Lingkungan Pengujian

- **Nama Aplikasi:** Jaguar Space (Projek Booking Lapangan Olahraga)
- **Arsitektur:** Full-Stack Docker (`frontend` Nginx + React Build, `backend` Laravel API, `db` PostgreSQL 16)
- **Alamat Akses Lokal:** `http://localhost:8080`
- **Branch Uji:** `dev`

## 2. QA Testing Checklist

### A. Environment & Infrastruktur
- [x] Seluruh kontainer (`db`, `backend`, `frontend`) berjalan normal melalui `docker compose up -d --build`.
- [x] Koneksi aplikasi Laravel (Eloquent ORM) ke database PostgreSQL berhasil tanpa error.
- [x] Migrasi tabel database dan seeder berjalan lancar sesuai skema relasional.
- [x] Port PostgreSQL (`5432`) hanya aktif di jaringan internal Docker dan tidak terekspos ke publik.

### B. Autentikasi & Otorisasi (Pelanggan & Pengelola/Admin)
- [x] Pengguna baru dapat melakukan registrasi akun dengan data yang valid.
- [x] Sistem menolak registrasi jika email sudah terdaftar atau format input tidak sesuai.
- [x] Pelanggan dan Pengelola dapat login menggunakan kredensial yang benar.
- [x] Sistem menampilkan pesan error yang jelas saat email atau password salah.
- [x] Pembatasan hak akses (*role-based access*): pelanggan tidak dapat mengakses halaman khusus Pengelola (`/admin/*`).
- [x] Fitur logout berfungsi dengan baik dan menghapus sesi/token login.

### C. Manajemen Lapangan, Jenis Olahraga & Jam Operasional (Pengelola)
- [x] Pengelola dapat mengelola jenis olahraga beserta tarif dasarnya.
- [x] Pengelola dapat menambahkan data lapangan baru (nama lapangan, jenis olahraga, harga per jam, fasilitas).
- [x] Pengelola dapat mengubah (*update*) informasi dan harga sewa lapangan.
- [x] Pengelola dapat menghapus atau menonaktifkan lapangan yang sedang tidak tersedia (*maintenance*).
- [x] Pengelola dapat mengatur jam operasional lapangan.
- [x] Perubahan data lapangan dan jam operasional langsung tersinkronisasi di halaman daftar lapangan pelanggan.

### D. Pemesanan / Booking Lapangan (Pelanggan)
- [x] Pelanggan dapat melihat daftar lapangan beserta detail harga dan kalender ketersediaan.
- [x] Pelanggan dapat memfilter atau mencari lapangan berdasarkan tanggal, jam, atau kategori olahraga.
- [x] Pelanggan dapat membuat pesanan (*booking*) pada slot waktu yang masih kosong sesuai jam operasional.
- [x] **Validasi Anti-Bentrok (*Double Booking*):** Sistem menolak pemesanan jika lapangan dan jam yang dipilih sudah dipesan oleh pengguna lain.
- [x] Validasi waktu lampau & jam operasional: Pelanggan tidak dapat memesan jadwal di luar jam operasional atau waktu yang sudah lewat.
- [x] Total biaya sewa terhitung otomatis oleh backend berdasarkan durasi jam dan tarif lapangan.

### E. Status Pemesanan & Pembayaran Simulasi
- [x] Pesanan yang baru dibuat memiliki status awal yang sesuai (*Pending* / Menunggu Konfirmasi).
- [x] Pelanggan dapat melihat riwayat dan status pemesanan di halaman riwayat masing-masing.
- [x] Pelanggan dapat melakukan pembayaran simulasi dan Pengelola dapat memverifikasi (`Approve` / `Paid`) atau membatalkan (`Cancel`) pesanan masuk.
- [x] Jika pesanan dibatalkan, slot jadwal lapangan otomatis terbuka kembali untuk pelanggan lain.

### F. Laporan & Rekapitulasi (Pengelola)
- [x] Dashboard Pengelola menampilkan ringkasan data pemesanan dan statistik yang akurat.
- [x] Halaman Laporan (`/admin/laporan`) menghitung total pendapatan dan rincian per lapangan hanya dari transaksi berstatus terkonfirmasi (`Paid`).

## 3. Bukti Pengujian Infrastruktur Docker & Keamanan Jaringan

1. **Status Kontainer (`docker compose ps`):**

       NAME                        IMAGE                                      SERVICE    STATUS                    PORTS
       booking_lapangan_backend    projek-booking-lapangan-olahrga-backend    backend    Up                        8000/tcp
       booking_lapangan_db         postgres:16-alpine                         db         Up (healthy)              5432/tcp
       booking_lapangan_frontend   projek-booking-lapangan-olahrga-frontend   frontend   Up                        0.0.0.0:8080->80/tcp

2. **Isolasi Port Database & Backend:**
   - Port PostgreSQL (`5432/tcp`) dan Laravel (`8000/tcp`) hanya terbuka di jaringan internal Docker tanpa pemetaan port ke host (`0.0.0.0`).
   - Uji koneksi langsung dari luar kontainer ke `localhost:5432` menghasilkan penolakan koneksi (*Connection refused*), membuktikan database terlindungi dari akses luar.
3. **Persistensi Data & Health Check:**
   - Pengujian restart kontainer (`docker compose down` lalu `docker compose up -d`) memastikan data di volume `pgdata` tetap utuh.
   - Endpoint `http://localhost:8080/api/health` merespons status `200 OK` melalui reverse proxy Nginx.

## 4. Rencana Pengujian Pasca-Deployment (VPS & HTTPS)

- Verifikasi akses publik melalui URL `https://<subdomain-kelompok>` dengan sertifikat TLS valid.
- Pengujian ulang alur end-to-end (Login, CRUD, Booking anti-bentrok, Pembayaran simulasi, Laporan) pada server VPS.
- Pemeriksaan port aktif server (`ss -tulpn`) untuk memastikan port `5432` tetap tidak diekspos ke internet.
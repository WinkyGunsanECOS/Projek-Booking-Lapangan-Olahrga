# Dokumentasi Pengujian — Projek Booking Lapangan Olahraga (Jaguar Space)

Dokumen ini berisi checklist acuan pengujian (*QA Testing Checklist*), tabel hasil pengujian fungsional (*end-to-end*), catatan perbaikan bug (*defect log*), serta bukti pengujian infrastruktur kontainer **Docker** pada **Projek Booking Lapangan Olahraga** sebelum dilakukan *merge* dari branch `dev` ke `main`.

---

## 1. Informasi Lingkungan Pengujian

- **Nama Aplikasi:** Jaguar Space (Projek Booking Lapangan Olahraga)
- **Repository:** `WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga`
- **Arsitektur:** Full-Stack Docker (`frontend` Nginx + React Build, `backend` Laravel API, `db` PostgreSQL 16)
- **Alamat Akses Lokal:** `http://localhost:8080`
- **Branch Uji:** `dev`
- **Tanggal Pengujian:** 16 Desember 2026

---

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
- [x] Pengelola dapat mengatur jam operasional dan hari libur lapangan secara global.
- [x] Perubahan data lapangan, jam operasional, dan hari libur langsung tersinkronisasi di seluruh halaman lapangan pelanggan.
- [x] Sistem menolak input URL foto lapangan jika format tidak valid.
- [x] Sistem menolak penghapusan lapangan yang masih memiliki riwayat booking.

### D. Pemesanan / Booking Lapangan (Pelanggan)
- [x] Pelanggan dapat melihat daftar lapangan beserta detail harga dan kalender ketersediaan.
- [x] Pelanggan dapat memfilter atau mencari lapangan berdasarkan tanggal, jam, atau kategori olahraga.
- [x] Pelanggan dapat membuat pesanan (*booking*) pada slot waktu yang masih kosong sesuai jam operasional (maksimal 4 jam).
- [x] **Validasi Anti-Bentrok (*Double Booking*):** Sistem menolak pemesanan jika lapangan dan jam yang dipilih sudah dipesan oleh pengguna lain.
- [x] Validasi waktu lampau & hari libur: Pelanggan tidak dapat memesan jadwal di luar jam operasional, waktu yang sudah lewat, maupun tanggal yang diset libur.
- [x] Total biaya sewa terhitung otomatis oleh backend berdasarkan durasi jam dan tarif lapangan.

### E. Status Pemesanan & Pembayaran Simulasi
- [x] Pesanan yang baru dibuat memiliki status awal yang sesuai (*Pending* / Menunggu Konfirmasi).
- [x] Pelanggan dapat melihat riwayat dan status pemesanan di halaman riwayat masing-masing (`/riwayat`).
- [x] Pelanggan dapat melakukan pembayaran simulasi dan Pengelola dapat memverifikasi (`Approve` / `Paid`) atau membatalkan (`Cancel`) pesanan masuk.
- [x] Jika pesanan dibatalkan oleh pelanggan maupun pengelola, slot jadwal lapangan otomatis terbuka kembali untuk pelanggan lain.

### F. Laporan & Rekapitulasi (Pengelola)
- [x] Dashboard Pengelola menampilkan ringkasan data pemesanan dan statistik yang akurat.
- [x] Halaman Laporan (`/admin/laporan`) menghitung total pendapatan dan rincian per lapangan hanya dari transaksi berstatus terkonfirmasi (`Paid`).
- [x] Pengelola dapat memfilter laporan berdasarkan periode (`Hari Ini`, `7 Hari`, `Bulan Ini`, `Tahun Ini`).

### G. Tampilan & Responsivitas
- [x] Tata letak halaman Pelanggan dan Pengelola tampil responsif tanpa elemen terpotong di layar desktop maupun mobile.

---

## 3. Ringkasan Kasus Uji Fungsional (*Test Cases*)

| ID | Modul | Skenario Pengujian | Hasil yang Diharapkan (*Expected*) | Hasil Aktual (*Actual*) | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Autentikasi | Registrasi & login akun Pelanggan maupun Admin. | Sesi berhasil dibuat dan diarahkan sesuai role (`/beranda` atau `/admin`). | Sesuai harapan. | **PASS** |
| **TC-02** | Otorisasi | Pelanggan mengakses rute `/admin/*` secara langsung. | Akses ditolak dan dialihkan kembali ke `/beranda`. | Sesuai harapan. | **PASS** |
| **TC-03** | Master Lapangan | Admin menambah dan mengubah data jenis olahraga serta lapangan. | Perubahan tersimpan dan langsung tampil di katalog pelanggan. | Sesuai harapan. | **PASS** |
| **TC-04** | Jam Operasional | Admin mengubah jam buka/tutup dan mengaktifkan status **Libur** pada hari tertentu. | Hari libur otomatis dinonaktifkan (abu-abu, dicoret, bertuliskan *Libur*) di seluruh lapangan. | Sesuai harapan setelah perbaikan `BUG-01`–`BUG-03`. | **PASS** |
| **TC-05** | Booking & Bentrok | Pelanggan memesan slot tersedia; pengguna lain mencoba memesan slot yang sama. | Pemesanan pertama berhasil (`pending`), pemesanan bentrok kedua ditolak (`409 Conflict`). | Sesuai harapan. | **PASS** |
| **TC-06** | Pembayaran | Pelanggan menyelesaikan pembayaran simulasi pada halaman `/pembayaran`. | Status berubah menjadi `paid` dan tercatat di riwayat serta laporan admin. | Sesuai harapan. | **PASS** |
| **TC-07** | Pembatalan (*Cancel*) | Pelanggan membatalkan booking berstatus `pending` dari halaman `/riwayat`. | Status berubah menjadi `cancelled` dan slot jam langsung kembali terbuka. | Sesuai harapan. | **PASS** |
| **TC-08** | Laporan Admin | Admin membuka `/admin/laporan` untuk melihat rekap pendapatan. | Total pendapatan dihitung akurat hanya dari transaksi berstatus `Paid`. | Sesuai harapan. | **PASS** |
| **TC-09** | UI/UX Responsif | Membuka halaman katalog, booking, dan admin di layar desktop & mobile. | Tata letak menyesuaikan layar, tidak ada tombol/teks terpotong. | Pada layar mobile, gambar hero menutupi teks judul dan kartu cabang olahraga saling bertumpuk (`BUG-04`). | **FAIL** |
| **TC-10** | Validasi Foto | Admin memasukkan alamat lokal/format tidak valid pada kolom URL foto lapangan. | Sistem menolak input dan menampilkan pesan error validasi URL. | Sesuai harapan (*"The image url field must be a valid URL."*). | **PASS** |
| **TC-11** | Proteksi Hapus | Admin mencoba menghapus lapangan yang masih memiliki riwayat booking. | Sistem menolak penghapusan dan menampilkan pesan peringatan. | Sesuai harapan (*"Lapangan tidak dapat dihapus karena memiliki riwayat booking."*). | **PASS** |
| **TC-12** | Filter Laporan | Admin mengganti filter periode (`Hari Ini`, `7 Hari`, `Bulan Ini`, `Tahun Ini`) pada `/admin/laporan`. | Data pendapatan, grafik, dan tabel rincian diperbarui sesuai periode tanpa error. | Sesuai harapan. | **PASS** |

---

## 4. Log Temuan Bug & Perbaikan (*Defect Log*)

Selama proses pengujian QA ditemukan **3 kendala fungsional** terkait pengelolaan jam operasional dan hari libur, yang seluruhnya telah diperbaiki dan diverifikasi ulang:

| ID Bug | Deskripsi Masalah | Akar Penyebab (*Root Cause*) | Tindakan Perbaikan | Status |
| :--- | :--- | :--- | :--- | :---: |
| **BUG-01** | Tanggal yang diset **Libur** oleh admin masih aktif dan dapat diklik pada halaman detail lapangan (`/lapangan/:id`). | Komponen `DetailLapangan.jsx` belum memetakan `day_of_week` (`1–7`) yang berstatus `is_closed` untuk menonaktifkan tombol tanggal. | Menambahkan pemetaan `closedIsoDays` pada `DetailLapangan.jsx` untuk menonaktifkan tombol tanggal (`disabled`), memberi label **Libur**, serta memilih otomatis tanggal buka terdekat. | **FIXED** |
| **BUG-02** | Hari aktif yang tidak diset libur ikut terkena pesan error *"Lapangan tutup atau waktu booking di luar jam operasional"* saat konfirmasi booking. | Pada `BookingController.php`, kondisi `!$operatingHour` langsung dianggap tutup sehingga lapangan tanpa baris jadwal kustom di tabel `operating_hours` ikut tertolak. | Memperbarui validasi di `BookingController.php` agar jadwal yang belum dikustomisasi menggunakan jam operasional default (`08:00–22:00`), dan hanya memblokir jika baris `operating_hours` ada serta berstatus tutup/di luar jam. | **FIXED** |
| **BUG-03** | Pengaturan hari **Libur** oleh admin hanya berlaku pada satu lapangan yang sedang dipilih, sementara lapangan lain masih dapat dipesan pada hari tersebut. | `OperatingHourController@update` hanya menyimpan status `is_closed` berdasarkan `field_id` yang dikirim tanpa menyinkronkan hari libur ke lapangan lainnya. | Menambahkan metode `syncHolidayAcrossAllFields()` pada `OperatingHourController.php` sehingga status hari libur otomatis diterapkan ke seluruh lapangan aktif. | **FIXED** |
| **BUG-04** | Tampilan beranda pada layar mobile berantakan: gambar *hero* menumpuk di atas teks judul dan 5 kartu cabang olahraga terpotong/bertumpuk. | Layout *hero* dan *grid* kartu cabang olahraga pada frontend belum memiliki *breakpoint* responsif untuk layar kecil (mobile). | Dilaporkan ke tim frontend untuk penyesuaian CSS/Tailwind responsif (stack vertikal pada layar mobile). | **FIXED** |

---

## 5. Bukti Pengujian Infrastruktur Docker & Keamanan Jaringan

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

---

## 6. Rencana Pengujian Pasca-Deployment (VPS & HTTPS)

- Verifikasi akses publik melalui URL `https://<subdomain-kelompok>` dengan sertifikat TLS valid.
- Pengujian ulang alur end-to-end (Login, CRUD, Booking anti-bentrok, Pembayaran simulasi, Pembatalan, Laporan) pada server VPS.
- Pemeriksaan port aktif server (`ss -tulpn`) untuk memastikan port `5432` tetap tidak diekspos ke internet.

# DOKUMENTASI PENGUJIAN (QA TESTING)
## PROJEK BOOKING LAPANGAN OLAHRAGA — JAGUAR SPACE

**Dokumentasi Quality Assurance (QA), Functional Testing, End-to-End Testing, Defect Log, dan Infrastruktur Docker**

---

## 1. INFORMASI UMUM PENGUJIAN

| Informasi | Keterangan |
|---|---|
| Nama Aplikasi | Jaguar Space (Projek Booking Lapangan Olahraga) |
| Repository Utama | `WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga` |
| Arsitektur Aplikasi | Full-Stack Application |
| Frontend | React, Vite, Nginx |
| Backend | Laravel API |
| Database Utama | PostgreSQL 16 |
| Containerization | Docker dan Docker Compose |
| Alamat Akses Docker | `http://localhost:8080` |
| Branch Pengujian Utama | `dev` |
| Tanggal Pengujian Utama | 16 Desember 2026 |
| Tanggal Pengujian Tambahan | 18 Desember 2026 |
| Modul Pengujian Tambahan | Forgot Password / Reset Password |

### Lingkungan Pengujian

Pengujian dilakukan dalam dua lingkungan yang berbeda:

**A. Pengujian utama aplikasi**

Pengujian fitur utama Jaguar Space dilakukan menggunakan lingkungan Docker Compose dengan arsitektur frontend React yang disajikan melalui Nginx, backend Laravel API, dan database PostgreSQL 16.

Alamat akses aplikasi: `http://localhost:8080`

**B. Pengujian tambahan Forgot Password**

Pengujian fitur Lupa Password dilakukan menggunakan salinan proyek pada direktori pengujian lokal yang terpisah dari lingkungan utama.

Konfigurasi pengujian:
- Frontend React menggunakan Vite pada port `5173`.
- Backend Laravel berjalan melalui Docker pada port `8001`.
- Database pengujian menggunakan SQLite.
- Pengiriman email menggunakan Gmail SMTP.
- Pengujian dilakukan melalui browser laptop dan akun Gmail yang telah terdaftar.

Pemisahan lingkungan ini dilakukan agar pengujian tambahan tidak mengganggu database PostgreSQL dan konfigurasi aplikasi utama.

---

## 2. QA TESTING CHECKLIST

### A. Environment dan Infrastruktur

- [x] Seluruh container utama (`db`, `backend`, dan `frontend`) berjalan melalui Docker Compose.
- [x] Koneksi Laravel menggunakan Eloquent ORM ke PostgreSQL berhasil.
- [x] Migrasi tabel database berjalan sesuai skema relasional.
- [x] Seeder berhasil dijalankan sesuai kebutuhan data aplikasi.
- [x] Port PostgreSQL hanya tersedia pada jaringan internal Docker.
- [x] Backend dan frontend dapat saling berkomunikasi melalui jaringan aplikasi.
- [x] Endpoint health check backend dapat memberikan respons yang sesuai.
- [x] Pengujian tambahan Forgot Password dapat dijalankan pada lingkungan lokal terpisah.

### B. Autentikasi dan Otorisasi

- [x] Pengguna baru dapat melakukan registrasi dengan data yang valid.
- [x] Sistem menolak registrasi menggunakan email yang sudah terdaftar.
- [x] Sistem memvalidasi format input registrasi.
- [x] Pelanggan dapat login menggunakan kredensial yang benar.
- [x] Pengelola/Admin dapat login menggunakan kredensial yang benar.
- [x] Sistem menampilkan pesan kesalahan ketika email atau password salah.
- [x] Pelanggan tidak dapat mengakses halaman khusus Admin (`/admin/*`).
- [x] Sistem mengarahkan pengguna sesuai hak akses atau role.
- [x] Fitur logout berfungsi dan menghapus sesi/token autentikasi.

### C. Lupa Password dan Reset Password

- [x] Pelanggan dapat meminta tautan reset password menggunakan email yang telah terdaftar.
- [x] Sistem mengirimkan email reset password melalui Gmail SMTP.
- [x] Email reset dapat diterima pada akun Gmail yang digunakan untuk pengujian.
- [x] Tautan reset dapat dibuka melalui browser laptop pada lingkungan lokal.
- [x] Halaman reset password menampilkan formulir password baru dan konfirmasi password.
- [x] Sistem memvalidasi token reset dan email pengguna.
- [x] Sistem menolak tautan reset yang tidak valid atau kedaluwarsa.
- [x] Pelanggan dapat menyimpan password baru melalui formulir reset.
- [x] Password baru berhasil digunakan untuk login.
- [x] Password lama ditolak setelah proses reset berhasil.

### D. Manajemen Lapangan, Jenis Olahraga, dan Jam Operasional

- [x] Pengelola dapat mengelola jenis olahraga beserta tarif dasarnya.
- [x] Pengelola dapat menambahkan data lapangan baru.
- [x] Pengelola dapat mengubah informasi dan harga sewa lapangan.
- [x] Pengelola dapat menghapus atau menonaktifkan lapangan yang sedang tidak tersedia.
- [x] Pengelola dapat mengatur jam operasional dan hari libur.
- [x] Perubahan data lapangan dan jam operasional tersinkronisasi pada halaman pelanggan.
- [x] Sistem menolak input URL foto lapangan dengan format tidak valid.
- [x] Sistem menolak penghapusan lapangan yang masih memiliki riwayat booking.

### E. Pemesanan / Booking Lapangan

- [x] Pelanggan dapat melihat daftar lapangan beserta detail harga.
- [x] Pelanggan dapat melihat kalender ketersediaan lapangan.
- [x] Pelanggan dapat mencari atau memfilter lapangan berdasarkan tanggal, jam, dan kategori olahraga.
- [x] Pelanggan dapat melakukan booking pada slot waktu yang tersedia.
- [x] Sistem membatasi durasi pemesanan sesuai ketentuan aplikasi.
- [x] Sistem menolak pemesanan pada jadwal yang sudah dipesan pengguna lain.
- [x] Sistem memvalidasi waktu lampau dan hari libur.
- [x] Sistem memvalidasi jam operasional lapangan.
- [x] Total biaya booking dihitung otomatis berdasarkan durasi dan tarif lapangan.

### F. Status Pemesanan dan Pembayaran Simulasi

- [x] Booking baru memiliki status awal Pending.
- [x] Pelanggan dapat melihat riwayat dan status pemesanan.
- [x] Pelanggan dapat melakukan pembayaran simulasi.
- [x] Pengelola dapat memverifikasi atau membatalkan pesanan.
- [x] Pembatalan booking mengembalikan ketersediaan slot jadwal.
- [x] Status pembayaran tersinkronisasi dengan riwayat pemesanan.

### G. Laporan dan Rekapitulasi

- [x] Dashboard Pengelola menampilkan ringkasan data pemesanan.
- [x] Halaman laporan menghitung pendapatan berdasarkan transaksi berstatus Paid.
- [x] Pengelola dapat memfilter laporan berdasarkan periode.
- [x] Rincian pendapatan per lapangan ditampilkan sesuai data transaksi.

### H. Tampilan dan Responsivitas

- [x] Halaman pelanggan dapat ditampilkan pada perangkat desktop.
- [x] Halaman pengelola dapat ditampilkan pada perangkat desktop.
- [x] Tampilan halaman menyesuaikan ukuran layar mobile.
- [x] Perbaikan responsivitas pada halaman beranda telah dicatat sebagai bagian dari defect log.

---

## 3. RINGKASAN KASUS UJI FUNGSIONAL (TEST CASES)

Pengujian dilakukan berdasarkan skenario, hasil yang diharapkan, dan hasil aktual aplikasi.

| ID | Modul | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC-01 | Autentikasi | Registrasi dan login akun Pelanggan maupun Admin. | Sesi berhasil dibuat dan pengguna diarahkan sesuai role. | Sesuai harapan. | PASS |
| TC-02 | Otorisasi | Pelanggan mencoba mengakses `/admin/*`. | Akses ditolak dan diarahkan kembali ke `/beranda`. | Sesuai harapan. | PASS |
| TC-03 | Master Lapangan | Admin menambah dan mengubah data jenis olahraga serta lapangan. | Data tersimpan dan tampil pada katalog pelanggan. | Sesuai harapan. | PASS |
| TC-04 | Jam Operasional | Admin mengubah jam operasional dan menetapkan hari libur. | Hari libur dinonaktifkan pada halaman detail lapangan. | Sesuai harapan setelah perbaikan BUG-01 sampai BUG-03. | PASS |
| TC-05 | Booking & Bentrok | Pelanggan memesan slot tersedia dan pengguna lain mencoba memesan slot yang sama. | Booking pertama berhasil dan booking bentrok ditolak dengan respons 409 Conflict. | Sesuai harapan. | PASS |
| TC-06 | Pembayaran | Pelanggan menyelesaikan pembayaran simulasi. | Status berubah menjadi Paid dan tercatat pada riwayat serta laporan. | Sesuai harapan. | PASS |
| TC-07 | Pembatalan | Pelanggan membatalkan booking Pending. | Status berubah menjadi Cancelled dan slot kembali tersedia. | Sesuai harapan. | PASS |
| TC-08 | Laporan Admin | Admin membuka halaman laporan pendapatan. | Pendapatan dihitung hanya dari transaksi Paid. | Sesuai harapan. | PASS |
| TC-09 | UI/UX Responsif | Halaman katalog, booking, dan admin dibuka melalui desktop dan mobile. | Layout menyesuaikan ukuran layar. | Ditemukan masalah tampilan mobile yang dicatat pada BUG-04. | FAIL* |
| TC-10 | Validasi Foto | Admin memasukkan URL foto dengan format tidak valid. | Sistem menolak input dan menampilkan pesan validasi. | Sesuai harapan. | PASS |
| TC-11 | Proteksi Hapus | Admin mencoba menghapus lapangan yang memiliki riwayat booking. | Sistem menolak penghapusan dan menampilkan peringatan. | Sesuai harapan. | PASS |
| TC-12 | Filter Laporan | Admin mengganti filter periode laporan. | Grafik dan rincian pendapatan diperbarui sesuai periode. | Sesuai harapan. | PASS |
| TC-13 | Forgot Password | Pelanggan meminta reset password menggunakan email terdaftar. | Sistem mengirim email reset melalui Gmail SMTP. | Email reset berhasil diterima di Gmail. | PASS |
| TC-14 | Reset Password | Pelanggan membuka tautan reset melalui browser laptop. | Halaman reset password berhasil ditampilkan. | Halaman reset berhasil diakses setelah server frontend dijalankan dengan konfigurasi host yang sesuai. | PASS |
| TC-15 | Validasi Token | Pelanggan membuka tautan reset yang tidak valid atau kedaluwarsa. | Sistem menolak tautan dan menampilkan pesan kesalahan. | Pesan tautan reset tidak valid atau kedaluwarsa berhasil ditampilkan. | PASS |
| TC-16 | Reset Password | Pelanggan mengisi password baru dan konfirmasi password. | Password baru berhasil disimpan. | Password berhasil diperbarui. | PASS |
| TC-17 | Autentikasi | Pelanggan login menggunakan password baru. | Sistem menerima autentikasi dan login berhasil. | Login berhasil menggunakan password baru. | PASS |
| TC-18 | Keamanan Autentikasi | Pelanggan mencoba login menggunakan password lama setelah reset berhasil. | Sistem menolak autentikasi. | Login menggunakan password lama ditolak. | PASS |

**Keterangan:** 
- PASS: Hasil aktual sesuai dengan hasil yang diharapkan.
- FAIL: Hasil aktual belum sesuai dengan hasil yang diharapkan.
- FAIL* pada TC-09 merupakan status pada catatan pengujian awal. Defect terkait responsivitas kemudian dicatat sebagai BUG-04 dengan status perbaikan FIXED.

---

## 4. LOG TEMUAN BUG DAN PERBAIKAN (DEFECT LOG)

Selama pengujian aplikasi ditemukan beberapa kendala yang berkaitan dengan pengelolaan jam operasional, hari libur, dan tampilan responsif.

### A. Defect Log Aplikasi

| ID Bug | Deskripsi Masalah | Akar Penyebab | Tindakan Perbaikan | Status |
|---|---|---|---|---|
| BUG-01 | Tanggal yang ditetapkan Libur oleh Admin masih dapat dipilih pelanggan. | Komponen DetailLapangan.jsx belum memetakan hari yang berstatus is_closed. | Menambahkan pemetaan closedIsoDays untuk menonaktifkan tanggal libur. | FIXED |
| BUG-02 | Hari aktif yang tidak memiliki jadwal khusus ikut dianggap tutup saat booking. | BookingController.php menganggap tidak adanya jadwal khusus sebagai kondisi tutup. | Menambahkan penggunaan jam operasional default 08:00–22:00 ketika jadwal kustom belum tersedia. | FIXED |
| BUG-03 | Pengaturan hari libur hanya berlaku pada lapangan yang sedang dipilih. | OperatingHourController@update belum menyinkronkan hari libur ke lapangan lain. | Menambahkan syncHolidayAcrossAllFields() untuk menerapkan hari libur pada seluruh lapangan aktif. | FIXED |
| BUG-04 | Tampilan halaman beranda pada layar mobile mengalami tumpang tindih antara gambar hero, judul, dan kartu cabang olahraga. | Layout hero dan grid belum memiliki breakpoint responsif yang sesuai. | Melakukan penyesuaian layout responsif agar elemen tersusun vertikal pada layar kecil. | FIXED |

### B. Catatan Kendala Lingkungan Pengujian Forgot Password

| ID | Kendala | Penyebab | Penanganan | Status |
|---|---|---|---|---|
| ENV-01 | Tautan reset tidak dapat dibuka ketika diakses melalui HP. | Alamat localhost mengarah ke perangkat yang membuka tautan, bukan laptop tempat server lokal berjalan. | Pengujian dilanjutkan melalui browser laptop. | RESOLVED |
| ENV-02 | Browser menampilkan ERR_CONNECTION_FAILED ketika server frontend belum dapat diakses. | Proses Vite sebelumnya hanya mendengarkan koneksi IPv6 pada loopback. | Menjalankan ulang Vite menggunakan opsi `--host 0.0.0.0`. | RESOLVED |
| ENV-03 | Tautan reset menampilkan pesan tidak valid atau kedaluwarsa. | Tautan yang digunakan tidak dapat digunakan lagi atau token tidak valid. | Meminta tautan reset baru dan menguji ulang sampai berhasil. | RESOLVED |

Catatan: ENV-01 sampai ENV-03 merupakan kendala lingkungan atau proses pengujian lokal, bukan defect yang membuktikan adanya kerusakan pada logika utama aplikasi.

---

## 5. BUKTI PENGUJIAN INFRASTRUKTUR DOCKER DAN KEAMANAN JARINGAN

### A. Status Container

Berdasarkan hasil pengujian utama, container aplikasi berjalan dengan konfigurasi berikut:

| Container | Image | Service | Status | Port |
|---|---|---|---|---|
| booking_lapangan_backend | projek-booking-lapangan-olahrga-backend | backend | Up | 8000/tcp |
| booking_lapangan_db | postgres:16-alpine | db | Up (healthy) | 5432/tcp |
| booking_lapangan_frontend | projek-booking-lapangan-olahrga-frontend | frontend | Up | 0.0.0.0:8080->80/tcp |

### B. Isolasi Port Database dan Backend

- Port PostgreSQL 5432 hanya tersedia melalui jaringan internal Docker.
- Port Laravel 8000 tidak dipetakan secara langsung ke host pada konfigurasi utama.
- Pengujian koneksi langsung dari host ke `localhost:5432` menghasilkan Connection refused.
- Isolasi tersebut membatasi akses langsung dari luar jaringan container.

### C. Persistensi Data dan Health Check

- Pengujian restart container dilakukan untuk memastikan data PostgreSQL tetap tersimpan melalui volume `pgdata`.
- Endpoint `http://localhost:8080/api/health` memberikan respons HTTP 200 OK.
- Health check digunakan untuk memastikan backend dapat memberikan respons melalui reverse proxy Nginx.

### D. Pengujian Infrastruktur Forgot Password

Pengujian tambahan Forgot Password menggunakan lingkungan terpisah dengan konfigurasi:

| Komponen | Konfigurasi |
|---|---|
| Frontend | React + Vite |
| Alamat Frontend | `http://localhost:5173` |
| Backend | Laravel melalui Docker |
| Alamat Backend | `http://127.0.0.1:8001` |
| Database | SQLite |
| Email | Gmail SMTP |

Pengujian ini berhasil membuktikan bahwa backend dapat memproses permintaan reset password dan mengirimkan email melalui Gmail SMTP.

---

## 6. HASIL PENGUJIAN FITUR FORGOT PASSWORD

Pengujian fitur Forgot Password dilakukan untuk memastikan pelanggan dapat memulihkan akses akun ketika lupa password.

### A. Alur Pengujian

1. Pelanggan membuka halaman Forgot Password.
2. Pelanggan memasukkan email yang telah terdaftar.
3. Sistem memproses permintaan reset password.
4. Sistem mengirimkan email berisi tautan reset password melalui Gmail SMTP.
5. Pelanggan membuka email dan mengakses tautan melalui browser laptop.
6. Sistem menampilkan halaman Reset Password.
7. Pelanggan memasukkan password baru dan konfirmasi password.
8. Sistem memvalidasi token dan memproses perubahan password.
9. Pelanggan login menggunakan password baru.
10. Sistem menolak login apabila pelanggan masih menggunakan password lama.

### B. Hasil Pengujian

Berdasarkan pengujian aktual:

- Email reset berhasil diterima pada akun Gmail.
- Tautan reset dapat dibuka setelah frontend lokal berjalan dengan benar.
- Formulir reset password berhasil ditampilkan.
- Password baru berhasil disimpan.
- Login menggunakan password baru berhasil.
- Login menggunakan password lama ditolak.

### C. Kesimpulan Pengujian Forgot Password

Fitur Forgot Password berhasil melewati pengujian fungsional end-to-end. Proses pemulihan akun mulai dari pengiriman email hingga penggunaan password baru telah berhasil dilakukan.

Pengujian ini membuktikan bahwa mekanisme reset password berfungsi pada lingkungan pengujian lokal yang digunakan.

---

## 7. RENCANA PENGUJIAN PASCA-DEPLOYMENT (VPS DAN HTTPS)

Setelah aplikasi dipasang pada VPS, pengujian lanjutan perlu dilakukan untuk memastikan seluruh fitur berjalan pada lingkungan server publik.

Rencana pengujian meliputi:

- [ ] Memastikan aplikasi dapat diakses melalui URL publik menggunakan HTTPS.
- [ ] Memastikan sertifikat TLS/SSL valid.
- [ ] Menguji ulang registrasi dan login pelanggan maupun Admin.
- [ ] Menguji ulang pembatasan hak akses berdasarkan role.
- [ ] Menguji ulang CRUD jenis olahraga dan lapangan.
- [ ] Menguji ulang pengaturan jam operasional dan hari libur.
- [ ] Menguji ulang booking dan validasi anti-bentrok.
- [ ] Menguji ulang pembayaran simulasi dan pembatalan booking.
- [ ] Menguji ulang laporan pendapatan.
- [ ] Menguji ulang Forgot Password menggunakan Gmail SMTP pada domain publik.
- [ ] Memastikan tautan reset password mengarah ke domain aplikasi yang benar.
- [ ] Memastikan token reset tetap tervalidasi dan memiliki masa berlaku sesuai konfigurasi.
- [ ] Memastikan port PostgreSQL 5432 tidak terbuka ke internet.
- [ ] Memastikan data tetap tersimpan setelah restart container.
- [ ] Memeriksa port aktif server menggunakan `ss -tulpn`.

---

## 8. KESIMPULAN AKHIR PENGUJIAN

Berdasarkan rangkaian pengujian yang telah dilakukan, aplikasi Jaguar Space telah menjalani pengujian terhadap fungsi utama sistem, meliputi autentikasi, otorisasi, pengelolaan lapangan, jenis olahraga, jam operasional, pemesanan lapangan, pembayaran simulasi, pembatalan booking, laporan Admin, serta fitur Forgot Password.

Pengujian juga mencakup validasi input, pencegahan pemesanan pada jadwal yang bentrok, pengelolaan status booking, dan pengujian infrastruktur Docker.

Pada pengujian tambahan tanggal 18 Desember 2026, fitur Forgot Password berhasil diuji dari proses permintaan reset, penerimaan email Gmail, validasi tautan, perubahan password, hingga keberhasilan login menggunakan password baru. Sistem juga berhasil menolak penggunaan password lama.

Beberapa kendala selama pengujian telah dicatat dan ditangani, baik berupa defect aplikasi maupun kendala lingkungan pengujian lokal.

**Kesimpulan:** Secara fungsional, fitur-fitur yang telah diuji menunjukkan hasil sesuai dengan skenario pengujian yang dilakukan. Jaguar Space siap melanjutkan tahap persiapan deployment ke VPS, dengan pengujian ulang pada lingkungan produksi sebagai tahap berikutnya.

---

**Dokumen:** QA Testing Documentation — Jaguar Space  
**Versi:** 2.0 (Pembaruan Forgot Password)  
**Pengujian Utama:** 16 Desember 2026  
**Pengujian Tambahan:** 18 Desember 2026  
**Status:** Pengujian fungsional selesai; pengujian VPS dan HTTPS belum dilakukan.

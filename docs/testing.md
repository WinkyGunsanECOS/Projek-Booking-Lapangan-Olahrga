# Checklist Pengujian Aplikasi (QA Testing Checklist)

Dokumen ini digunakan sebagai acuan pengujian fungsionalitas dan integrasi fitur pada **Projek Booking Lapangan Olahraga** sebelum dilakukan *merge* dari branch `dev` ke `main`.

## 1. Environment & Infrastruktur
- [ ] Kontainer database PostgreSQL berjalan normal melalui `docker compose up -d`.
- [ ] Koneksi aplikasi ke database (Prisma / ORM) berhasil tanpa error.
- [ ] Migrasi tabel database berjalan lancar dan sesuai skema.

## 2. Autentikasi & Otorisasi (User & Admin)
- [ ] Pengguna baru dapat melakukan registrasi akun dengan data yang valid.
- [ ] Sistem menolak registrasi jika email sudah terdaftar atau format input tidak sesuai.
- [ ] Pengguna dan Admin dapat login menggunakan kredensial yang benar.
- [ ] Sistem menampilkan pesan error yang jelas saat email atau password salah.
- [ ] Pembatasan hak akses (*role-based access*): pengguna biasa tidak dapat mengakses halaman khusus Admin.
- [ ] Fitur logout berfungsi dengan baik dan menghapus sesi login.

## 3. Manajemen Lapangan & Jadwal (Admin)
- [ ] Admin dapat menambahkan data lapangan baru (nama lapangan, jenis olahraga, harga per jam, fasilitas).
- [ ] Admin dapat mengubah (*update*) informasi dan harga sewa lapangan.
- [ ] Admin dapat menghapus atau menonaktifkan lapangan yang sedang tidak tersedia (*maintenance*).
- [ ] Perubahan data lapangan oleh Admin langsung tersinkronisasi di halaman daftar lapangan pengguna.

## 4. Pemesanan / Booking Lapangan (User)
- [ ] Pengguna dapat melihat daftar lapangan beserta detail harga dan jadwal ketersediaan.
- [ ] Pengguna dapat memfilter atau mencari lapangan berdasarkan tanggal, jam, atau kategori olahraga.
- [ ] Pengguna dapat membuat pesanan (*booking*) pada slot waktu yang masih kosong.
- [ ] **Validasi Anti-Bentrok (*Double Booking*):** Sistem menolak pemesanan jika lapangan dan jam yang dipilih sudah dipesan oleh pengguna lain.
- [ ] Validasi waktu lampau: Pengguna tidak dapat memesan jadwal pada tanggal atau jam yang sudah lewat.
- [ ] Total biaya sewa terhitung otomatis dengan akurat berdasarkan durasi jam dan harga per jam lapangan.

## 5. Status Pemesanan & Pembayaran
- [ ] Pesanan yang baru dibuat memiliki status awal yang sesuai (misal: *Pending* / Menunggu Konfirmasi).
- [ ] Pengguna dapat melihat riwayat dan status pemesanan di halaman profil/riwayat masing-masing.
- [ ] Admin dapat memverifikasi, menyetujui (*Approve*), atau membatalkan (*Cancel*) pesanan masuk.
- [ ] Jika pesanan dibatalkan, slot jadwal lapangan otomatis terbuka kembali untuk pengguna lain.

## 6. Laporan & Rekapitulasi (Admin)
- [ ] Dashboard Admin menampilkan ringkasan data pemesanan yang akurat.
- [ ] Rekapitulasi pendapatan hanya menghitung transaksi yang berstatus berhasil/selesai.
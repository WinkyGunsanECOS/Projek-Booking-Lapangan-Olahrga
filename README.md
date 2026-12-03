# Projek Booking Lapangan Olahraga

Aplikasi web pemesanan (*booking*) dan manajemen jadwal lapangan olahraga berbasis tim.

## Prasyarat (Prerequisites)

Pastikan perangkat sudah terinstal:
- **Git**
- **Docker Desktop** (untuk menjalankan database PostgreSQL secara lokal)
- **Node.js** (v18 atau terbaru)

## Panduan Instalasi Lokal

1. **Clone repositori dan pindah ke branch `dev`**
   ```bash
   git clone https://github.com/WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga.git
   cd Projek-Booking-Lapangan-Olahrga
   git checkout dev
   ```

2. **Konfigurasi Environment Variable**
   Salin file `.env.example` menjadi `.env`:
   - **Windows (CMD):**
     ```cmd
     copy .env.example .env
     ```
   - **Git Bash / Linux / macOS:**
     ```bash
     cp .env.example .env
     ```
   *(Sesuaikan kredensial di dalam `.env` jika diperlukan).*

3. **Jalankan Database dengan Docker Compose**
   Pastikan aplikasi Docker Desktop sudah berjalan, lalu jalankan perintah:
   ```bash
   docker compose up -d
   ```
   Untuk mengecek apakah kontainer database (`booking_lapangan_db`) sudah aktif:
   ```bash
   docker ps
   ```
   Untuk menghentikan kontainer setelah selesai bekerja:
   ```bash
   docker compose down
   ```

## Panduan Git Workflow & Struktur Branch

Agar kode tidak saling menimpa, seluruh anggota tim wajib mengikuti aturan percabangan berikut:

- **`main`**: Branch utama berisi kode rilis yang sudah stabil dan teruji. **Dilarang *push* langsung ke `main`.**
- **`dev`**: Branch utama pengembangan dan tempat integrasi fitur dari seluruh anggota tim sebelum digabung ke `main`.
- **Branch Fitur / Tugas (`feat/...`, `fix/...`, `docs/...`)**: Dibuat oleh masing-masing anggota dari branch `dev` sesuai tugas yang dikerjakan.

### Alur Pengerjaan Tugas:
1. Pastikan posisi berada di `dev` dan tarik pembaruan terbaru:
   ```bash
   git checkout dev
   git pull origin dev
   ```
2. Buat branch baru dari `dev` sesuai tugas (contoh: `feat/auth-login`, `feat/db-prisma`, `feat/admin-dashboard`):
   ```bash
   git checkout -b feat/nama-fitur
   ```
3. Kerjakan kode, lalu *commit* dan *push* ke branch fitur tersebut:
   ```bash
   git add .
   git commit -m "feat: deskripsi singkat perubahan"
   git push -u origin feat/nama-fitur
   ```
4. Buka halaman GitHub repositori dan buat **Pull Request (PR)** dengan target **`base: dev` <- `compare: feat/nama-fitur`**.
5. Setelah di-review dan dites, PR akan di-*merge* ke `dev`. Penggabungan `dev` ke `main` dilakukan di akhir pekan setelah seluruh integrasi dinyatakan aman.
# Projek Booking Lapangan Olahraga

Aplikasi web pemesanan (*booking*) dan manajemen jadwal lapangan olahraga berbasis tim menggunakan **Laravel** dan **PostgreSQL**.

## Prasyarat (Prerequisites)

Pastikan perangkat sudah terinstal:
- **Git**
- **Docker Desktop** (untuk menjalankan database PostgreSQL secara lokal)
- **PHP** (v8.2 atau terbaru)
- **Composer** (Dependency Manager untuk PHP)
- **Node.js & NPM** *(opsional, jika menggunakan Vite/Tailwind untuk aset frontend)*

## Panduan Instalasi Lokal

1. **Clone repositori dan pindah ke branch `dev`**
   ```bash
   git clone [https://github.com/WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga.git](https://github.com/WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga.git)
   cd Projek-Booking-Lapangan-Olahrga
   git checkout dev
   ```

2. **Install Dependensi Laravel**
   ```bash
   composer install
   ```

3. **Konfigurasi Environment Variable**
   Salin file `.env.example` menjadi `.env`, lalu buat *application key* Laravel:
   - **Windows (CMD):**
     ```cmd
     copy .env.example .env
     ```
   - **Git Bash / Linux / macOS:**
     ```bash
     cp .env.example .env
     ```
   Lalu jalankan:
   ```bash
   php artisan key:generate
   ```
   *(Pastikan pengaturan `DB_CONNECTION=pgsql`, `DB_HOST=127.0.0.1`, `DB_PORT=5432`, `DB_DATABASE=booking_lapangan`, `DB_USERNAME=postgres`, dan `DB_PASSWORD=postgres123` di `.env` sudah sesuai dengan `docker-compose.yml`).*

4. **Jalankan Database dengan Docker Compose & Migrasi Tabel**
   Pastikan aplikasi Docker Desktop sudah berjalan, lalu nyalakan kontainer database:
   ```bash
   docker compose up -d
   ```
   Setelah kontainer aktif, jalankan migrasi tabel Laravel:
   ```bash
   php artisan migrate
   ```

5. **Jalankan Server Lokal Laravel**
   ```bash
   php artisan serve
   ```
   Akses aplikasi melalui browser di `http://127.0.0.1:8000`.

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
2. Buat branch baru dari `dev` sesuai tugas (contoh: `feat/auth-login`, `feat/booking-crud`, `feat/admin-dashboard`):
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
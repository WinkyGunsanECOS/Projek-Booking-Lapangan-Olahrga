# Projek Booking Lapangan Olahraga (Jaguar Space)

Aplikasi web pemesanan (*booking*) dan manajemen jadwal lapangan olahraga berbasis tim menggunakan **Laravel**, **React (Vite)**, **PostgreSQL**, dan **Nginx** yang dikemas dalam kontainer **Docker**.

## Arsitektur Layanan (Docker)

- **`frontend` (Nginx + React Build):** Menyajikan antarmuka pengguna dan meneruskan permintaan `/api` ke kontainer backend melalui port `8080`.
- **`backend` (Laravel API):** Menangani autentikasi, manajemen lapangan, jadwal, pemesanan anti-bentrok (*double booking*), dan laporan pendapatan di jaringan internal port `8000`.
- **`db` (PostgreSQL 16):** Penyimpanan data relasional di jaringan internal port `5432` (tidak diekspos ke publik/host).

## Struktur Direktori

    Projek-Booking-Lapangan-Olahrga/
    ├── backend/                # API Laravel & konfigurasi database
    │   ├── app/
    │   ├── database/
    │   ├── routes/
    │   ├── .env.example
    │   ├── .dockerignore
    │   └── Dockerfile
    ├── frontend/               # Aplikasi React (Vite) & konfigurasi Nginx
    │   ├── src/
    │   ├── nginx.conf
    │   ├── .dockerignore
    │   └── Dockerfile
    ├── docs/                   # Dokumentasi teknis, ERD, API spec, & catatan testing
    ├── docker-compose.yml      # Orkestrasi kontainer (frontend, backend, db)
    └── README.md

## Prasyarat (Prerequisites)

Pastikan perangkat sudah terinstal:
- **Git**
- **Docker Desktop** (untuk menjalankan seluruh layanan `frontend`, `backend`, dan `db` dalam kontainer)
- **PHP** (v8.2 atau terbaru) *(opsional, jika ingin menjalankan backend secara manual di luar Docker)*
- **Composer** *(opsional, Dependency Manager untuk PHP)*
- **Node.js & NPM** *(opsional, jika ingin menjalankan server pengembangan frontend Vite secara manual)*

## Panduan Instalasi Lokal (Docker Full-Stack)

1. **Clone repositori dan pindah ke branch `dev`**

       git clone [https://github.com/WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga.git](https://github.com/WinkyGunsanECOS/Projek-Booking-Lapangan-Olahrga.git)
       cd Projek-Booking-Lapangan-Olahrga
       git checkout dev

2. **Konfigurasi Environment Variable Backend**

   Salin file `.env.example` di dalam folder `backend/` menjadi `backend/.env`:
   - **Windows (CMD / PowerShell):** `copy backend\.env.example backend\.env`
   - **Git Bash / Linux / macOS:** `cp backend/.env.example backend/.env`

   Pastikan `APP_KEY` sudah terisi dan pengaturan database di `backend/.env` sesuai dengan `docker-compose.yml`:

       DB_CONNECTION=pgsql
       DB_HOST=db
       DB_PORT=5432
       DB_DATABASE=booking_lapangan
       DB_USERNAME=postgres
       DB_PASSWORD=postgres123

3. **Build dan Jalankan Seluruh Kontainer dengan Docker Compose**

   Pastikan Docker Desktop sudah aktif, lalu nyalakan seluruh kontainer (`db`, `backend`, dan `frontend`) sekaligus menjalankan migrasi tabel Laravel secara otomatis:

       docker compose up -d --build

4. **Isi Data Awal / Seeder (Opsional)**

   Jika database masih kosong, isi data awal (akun admin, jenis olahraga, lapangan, dan jam operasional):

       docker compose exec backend php artisan db:seed

5. **Akses Aplikasi & Cek Status Kontainer**

   - Buka browser dan akses **`http://localhost:8080`**.
   - Pastikan ketiga kontainer berstatus `Up` dan port database (`5432`) tidak terbuka ke luar:

         docker compose ps

## Panduan Git Workflow & Struktur Branch

Agar kode tidak saling menimpa, seluruh anggota tim wajib mengikuti aturan percabangan berikut:

- **`main`**: Branch utama berisi kode rilis yang sudah stabil dan teruji. **Dilarang *push* langsung ke `main`.**
- **`dev`**: Branch utama pengembangan dan tempat integrasi fitur dari seluruh anggota tim sebelum digabung ke `main`.
- **Branch Fitur / Tugas (`feat/...`, `fix/...`, `docs/...`, `chore/...`)**: Dibuat oleh masing-masing anggota dari branch `dev` sesuai tugas yang dikerjakan.

### Alur Pengerjaan Tugas:

1. Pastikan posisi berada di `dev` dan tarik pembaruan terbaru:

       git checkout dev
       git pull origin dev

2. Buat branch baru dari `dev` sesuai tugas (contoh: `feat/auth-login`, `docs/update-readme`):

       git checkout -b feat/nama-fitur

3. Kerjakan kode, lalu *commit* dan *push* ke branch fitur tersebut:

       git add .
       git commit -m "feat: deskripsi singkat perubahan"
       git push -u origin feat/nama-fitur

4. Buka halaman GitHub repositori dan buat **Pull Request (PR)** dengan target **`base: dev` <- `compare: feat/nama-fitur`**.
5. Setelah di-review dan dites, PR akan di-*merge* ke `dev`. Penggabungan `dev` ke `main` dilakukan di akhir pekan setelah seluruh integrasi dinyatakan aman.
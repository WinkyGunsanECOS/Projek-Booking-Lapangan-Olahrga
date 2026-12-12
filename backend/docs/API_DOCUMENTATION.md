# Dokumentasi API Backend Booking Lapangan

Dokumentasi ini disusun dari route, controller, model, middleware, dan konfigurasi yang tersedia di backend. Prefix API Laravel adalah `/api`. Pada saat diperiksa, route list mencatat **31 route API**. Contoh respons di bawah adalah contoh representatif; pesan validasi Laravel dapat mengikuti locale konfigurasi aplikasi.

## 1. Informasi umum

- **Fungsi:** autentikasi pengguna, data olahraga/lapangan/jam operasional, booking, pembayaran simulasi, administrasi, dan laporan.
- **Teknologi:** Laravel 12, PHP dengan requirement Composer `^8.2`, Laravel Sanctum `^4.0`.
- **Database:** PostgreSQL untuk deployment; PHPUnit menetapkan SQLite in-memory untuk automated test.
- **Timezone aplikasi:** `Asia/Jakarta` (WIB). Timestamp model diserialisasi sebagai ISO 8601 dengan offset `+07:00`.
- **Base URL lokal:** `http://localhost:8000/api`.
- **Base URL production:** `https://<domain-api>/api`. Host production harus ditetapkan oleh tim deployment.
- **Format:** request dan response API menggunakan JSON. Tanggal input memakai `YYYY-MM-DD`; jam input booking/jam operasional memakai `HH:mm`.
- **Header JSON:** `Accept: application/json`; untuk body JSON gunakan `Content-Type: application/json`.
- **Bearer token:** kirim token hasil login/register pada header `Authorization: Bearer <token>`. Token Sanctum berlaku 7 hari. Tidak ada endpoint refresh token yang terdaftar.

```http
Accept: application/json
Content-Type: application/json
Authorization: Bearer <token>
```

Jangan memasukkan token, password, atau data sensitif ke log aplikasi. Untuk browser, hindari penyimpanan bearer token di `localStorage` bila memungkinkan; simpan di memori selama sesi atau gunakan penyimpanan aman sesuai platform.

### Bentuk error

Error tidak seluruhnya memakai satu envelope:

- Validasi Laravel: HTTP `422`, berisi `message` dan `errors`.
- Error eksplisit controller: umumnya berisi `status: "error"` dan `message`.
- Middleware autentikasi dapat mengembalikan `{"message":"Unauthenticated."}` dengan HTTP `401`.
- Middleware admin mengembalikan `status: "error"` dan `message` dengan HTTP `401` atau `403`.
- Error tak terduga: HTTP `500`; deployment harus memakai `APP_DEBUG=false` agar detail internal tidak dikirim.

Contoh validasi (`422`):

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email field is required."]
  }
}
```

Contoh error umum lainnya:

HTTP `401`:

```json
{"message":"Unauthenticated."}
```

HTTP `403`:

```json
{"status":"error","message":"Forbidden."}
```

HTTP `404` (contoh error controller; teks dapat berbeda per resource):

```json
{"status":"error","message":"Booking tidak ditemukan."}
```

HTTP `409` (contoh konflik booking):

```json
{"status":"error","message":"Jadwal lapangan sudah dipesan. Silakan pilih waktu lain."}
```

HTTP `429`:

```json
{"message":"Too Many Attempts."}
```

HTTP `500` pada mode non-debug:

```json
{"message":"Server Error"}
```

Untuk error server pada mode non-debug, Laravel mengembalikan response JSON generik (umumnya `{"message":"Server Error"}`); bentuk final dapat dipengaruhi exception handler/server.

Setiap detail endpoint di bawah mencantumkan status error yang dapat terjadi. Gunakan contoh umum di atas untuk bentuk error bawaan Laravel/middleware; body error khusus yang dikembalikan controller ditampilkan langsung pada endpoint terkait.

## 2. Daftar route API

Semua URL di tabel sudah menyertakan prefix `/api`. “Auth” berarti middleware `auth:sanctum`; seluruh route `/api/admin/*` memakai `auth:sanctum` dan `admin`. Route customer tidak memakai middleware role customer khusus; data booking tetap dibatasi ke pengguna dari token.

| # | Method | Endpoint | Controller | Middleware / akses |
|---:|---|---|---|---|
| 1 | GET | `/api/health` | Closure di `routes/api.php` | Publik |
| 2 | GET | `/api/sports` | `Api\FieldController@sports` | Publik |
| 3 | GET | `/api/fields` | `Api\FieldController@index` | Publik |
| 4 | GET | `/api/operating-hours` | `Api\OperatingHourController@index` | Publik |
| 5 | POST | `/api/register` | `Api\AuthController@register` | Publik; throttle 3 request/menit |
| 6 | POST | `/api/login` | `Api\AuthController@login` | Publik; throttle 5 request/menit |
| 7 | POST | `/api/logout` | `Api\AuthController@logout` | Auth |
| 8 | GET | `/api/my-bookings` | `Api\BookingController@myBookings` | Auth |
| 9 | GET | `/api/bookings/{id}` | `Api\BookingController@show` | Auth; hanya booking milik token |
| 10 | POST | `/api/bookings` | `Api\BookingController@store` | Auth |
| 11 | POST | `/api/bookings/{id}/cancel` | `Api\BookingController@cancel` | Auth; hanya booking milik token |
| 12 | POST | `/api/payments/simulate` | `Api\PaymentController@simulate` | Auth; simulasi hanya local/testing |
| 13 | GET | `/api/admin/dashboard` | `Api\Admin\ReportController@dashboard` | Auth + admin |
| 14 | GET | `/api/admin/reports/revenue` | `Api\Admin\ReportController@revenue` | Auth + admin |
| 15 | GET | `/api/admin/payments` | `Api\Admin\ReportController@payments` | Auth + admin |
| 16 | GET | `/api/admin/sports` | `Api\Admin\SportController@index` | Auth + admin |
| 17 | POST | `/api/admin/sports` | `Api\Admin\SportController@store` | Auth + admin |
| 18 | GET | `/api/admin/sports/{sport}` | `Api\Admin\SportController@show` | Auth + admin |
| 19 | PUT/PATCH | `/api/admin/sports/{sport}` | `Api\Admin\SportController@update` | Auth + admin |
| 20 | DELETE | `/api/admin/sports/{sport}` | `Api\Admin\SportController@destroy` | Auth + admin |
| 21 | GET | `/api/admin/fields` | `Api\Admin\FieldController@index` | Auth + admin |
| 22 | POST | `/api/admin/fields` | `Api\Admin\FieldController@store` | Auth + admin |
| 23 | GET | `/api/admin/fields/{field}` | `Api\Admin\FieldController@show` | Auth + admin |
| 24 | PUT/PATCH | `/api/admin/fields/{field}` | `Api\Admin\FieldController@update` | Auth + admin |
| 25 | DELETE | `/api/admin/fields/{field}` | `Api\Admin\FieldController@destroy` | Auth + admin |
| 26 | GET | `/api/admin/bookings` | `Api\Admin\BookingController@index` | Auth + admin |
| 27 | GET | `/api/admin/bookings/{booking}` | `Api\Admin\BookingController@show` | Auth + admin |
| 28 | PATCH | `/api/admin/bookings/{booking}/status` | `Api\Admin\BookingController@updateStatus` | Auth + admin |
| 29 | GET | `/api/admin/operating-hours` | `Api\OperatingHourController@index` | Auth + admin |
| 30 | POST | `/api/admin/operating-hours` | `Api\OperatingHourController@store` | Auth + admin |
| 31 | PUT | `/api/admin/operating-hours/{fieldId}/{day}` | `Api\OperatingHourController@update` | Auth + admin |

Laravel juga mendaftarkan `GET /up` dari konfigurasi health framework, di luar prefix `/api`. Route ini merender halaman health Laravel (bukan JSON API), mengembalikan HTTP `200` jika health check lolos dan `500` jika pemeriksaan gagal.

## 3. Health

### `GET /api/health`

- **Controller:** closure di `routes/api.php`; publik, tanpa parameter, query, atau body.
- **Request:** `GET /api/health`, tanpa body.
- **Sukses:** HTTP `200`.

```json
{"status":"ok","message":"Backend Laravel Booking Lapangan siap!"}
```

- **Error:** tidak ada error bisnis eksplisit; kegagalan server dapat menghasilkan `500` (lihat contoh error umum).

Route runtime `GET /up` bukan bagian dari 31 route API dan bukan JSON API.

## 4. Modul Authentication

### `POST /api/register`

- **Fungsi/controller:** membuat akun customer dan token; `AuthController@register`.
- **Parameter URL/query:** tidak ada.
- **Body wajib:** `name` string max 255, `email` email max 255 dan unik, `password` string min 8, `password_confirmation` harus sama.
- **Body opsional:** tidak ada. Field `role` tidak diterima untuk memilih role; registrasi publik selalu menghasilkan `customer`.
- **Request:**

```json
{
  "name": "Nama Customer",
  "email": "customer@example.test",
  "password": "<password>",
  "password_confirmation": "<password>"
}
```

- **Sukses:** HTTP `201`; `data.user` tidak menyertakan password atau remember token.

```json
{
  "status": "success",
  "message": "Registrasi berhasil.",
  "data": {
    "user": {
      "id": 12,
      "name": "Nama Customer",
      "email": "customer@example.test",
      "email_verified_at": null,
      "role": "customer",
      "created_at": "2026-12-13T10:00:00.000000+07:00",
      "updated_at": "2026-12-13T10:00:00.000000+07:00"
    },
    "token": "<token-dari-response>"
  }
}
```

- **Error:** `422` untuk input tidak valid/duplikasi email; `429` setelah batas throttle. Error validasi memakai envelope Laravel di bagian “Bentuk error”.

### `POST /api/login`

- **Fungsi/controller:** autentikasi email/password dan menerbitkan token; `AuthController@login`.
- **Body wajib:** `email` valid, `password` string.
- **Request:**

```json
{
  "email": "customer@example.test",
  "password": "<password>"
}
```

- **Sukses:** HTTP `200`; bentuk `data.user` dan `data.token` sama dengan register.
- **Error:** `401` jika kredensial salah (`{"status":"error","message":"Email atau password salah."}`); `422` untuk validasi; `429` setelah 5 request/menit.

### `POST /api/logout`

- **Fungsi/controller:** mencabut token Sanctum yang sedang digunakan; `AuthController@logout`.
- **Auth:** wajib; tanpa body.
- **Request:** tidak ada body.
- **Sukses:** HTTP `200`.

```json
{"status":"success","message":"Logout berhasil."}
```

- **Error:** `401` jika token tidak ada atau tidak valid.

## 5. Modul Sports

### `GET /api/sports`

- **Fungsi/controller:** daftar semua sport; `Api\FieldController@sports`.
- **Parameter/query/body:** tidak ada.
- **Sukses:** HTTP `200`; daftar dapat kosong. Response memakai `status: "ok"`.

```json
{
  "status": "ok",
  "data": [{
    "id": 1,
    "name": "Futsal",
    "slug": "futsal",
    "description": null,
    "created_at": "2026-12-13T10:00:00.000000+07:00",
    "updated_at": "2026-12-13T10:00:00.000000+07:00"
  }]
}
```

- **Error:** tidak ada error bisnis eksplisit; kegagalan server menghasilkan `500`.

### `GET /api/admin/sports`

- **Fungsi/controller:** daftar sports untuk admin, dengan `fields_count`; `Admin\SportController@index`.
- **Auth:** admin.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, `data` berupa array Sport ditambah `fields_count`.
- **Error:** `401` tanpa autentikasi; `403` jika bukan admin.

```json
{
  "status": "success",
  "data": [{
    "id": 1,
    "name": "Futsal",
    "slug": "futsal",
    "description": null,
    "fields_count": 2,
    "created_at": "2026-12-13T10:00:00.000000+07:00",
    "updated_at": "2026-12-13T10:00:00.000000+07:00"
  }]
}
```

### `POST /api/admin/sports`

- **Body wajib:** `name` string max 255; `slug` string `alpha_dash`, max 255, unik.
- **Body opsional:** `description` string atau `null`.
- **Request:**

```json
{"name":"Futsal","slug":"futsal","description":null}
```

- **Sukses:** HTTP `201`, `data` adalah Sport yang dibuat.
- **Error:** `401`, `403`, atau `422` (field tidak valid/slug duplikat).

```json
{"status":"success","data":{
  "id":2,"name":"Badminton","slug":"badminton","description":null,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00"
}}
```

### `GET /api/admin/sports/{sport}`

- **Path:** `sport` adalah ID model Sport.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, Sport dengan `fields_count`.
- **Error:** `401`, `403`, `404` jika ID tidak ditemukan.

```json
{
  "status":"success",
  "data":{
    "id":1,"name":"Futsal","slug":"futsal","description":null,
    "fields_count":2,
    "created_at":"2026-12-13T10:00:00.000000+07:00",
    "updated_at":"2026-12-13T10:00:00.000000+07:00"
  }
}
```

### `PUT/PATCH /api/admin/sports/{sport}`

- **Path:** `sport` adalah ID Sport.
- **Body:** `name` opsional (jika dikirim, wajib string max 255); `slug` opsional (jika dikirim, wajib alpha_dash, max 255, unik); `description` opsional string/null. Body boleh berisi sebagian field.
- **Request:**

```json
{"name":"Futsal Indoor","slug":"futsal-indoor"}
```

- **Sukses:** HTTP `200`, Sport terbaru dengan `fields_count`.
- **Error:** `401`, `403`, `404`, `422`.

### `DELETE /api/admin/sports/{sport}`

- **Path/body:** ID Sport; tanpa body.
- **Sukses:** HTTP `204`, tanpa response body.
- **Error:** `401`, `403`, `404`; `409` jika Sport masih memiliki lapangan.

```json
{"status":"error","message":"Olahraga tidak dapat dihapus karena masih memiliki lapangan."}
```

## 6. Modul Fields

### `GET /api/fields`

- **Fungsi/controller:** daftar lapangan aktif beserta Sport; `Api\FieldController@index`.
- **Query opsional:** `sport` (slug Sport), `max_price` (nilai di-cast ke integer oleh controller; tidak ada rule validasi request).
- **Request contoh:** `GET /api/fields?sport=futsal&max_price=200000`; tanpa body.
- **Sukses:** HTTP `200`, array kosong jika tidak ada hasil.

```json
{
  "status":"ok",
  "data":[{
    "id":4,"sport_id":1,"name":"Lapangan A","description":null,
    "price_per_hour":150000,"image_url":null,"is_active":true,
    "created_at":"2026-12-13T10:00:00.000000+07:00",
    "updated_at":"2026-12-13T10:00:00.000000+07:00",
    "sport":{
      "id":1,"name":"Futsal","slug":"futsal","description":null,
      "created_at":"2026-12-13T10:00:00.000000+07:00",
      "updated_at":"2026-12-13T10:00:00.000000+07:00"
    }
  }]
}
```

- **Error:** tidak ada error bisnis eksplisit; kegagalan server `500`.

### `GET /api/admin/fields`

- **Auth/controller:** admin; `Admin\FieldController@index`.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, semua field diurutkan berdasarkan nama dan disertai `sport`.
- **Error:** `401`, `403`.

```json
{"status":"success","data":[{
  "id":4,"sport_id":1,"name":"Lapangan A","description":null,
  "price_per_hour":150000,"image_url":null,"is_active":true,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00",
  "sport":{"id":1,"name":"Futsal","slug":"futsal","description":null,
    "created_at":"2026-12-13T10:00:00.000000+07:00",
    "updated_at":"2026-12-13T10:00:00.000000+07:00"}
}]}
```

### `POST /api/admin/fields`

- **Body wajib:** `sport_id` integer yang ada, `name` string max 255, `price_per_hour` integer >= 0.
- **Body opsional:** `description` string/null, `image_url` URL max 255/null, `is_active` boolean. Jika tidak diberikan, `is_active` default `true`.
- **Request:**

```json
{
  "sport_id": 1,
  "name": "Lapangan A",
  "description": null,
  "price_per_hour": 150000,
  "image_url": null,
  "is_active": true
}
```

- **Sukses:** HTTP `201`, field dengan relasi `sport`.
- **Error:** `401`, `403`, `422` (validasi atau sport tidak ditemukan).

```json
{"status":"success","data":{
  "id":4,"sport_id":1,"name":"Lapangan A","description":null,
  "price_per_hour":150000,"image_url":null,"is_active":true,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00",
  "sport":{"id":1,"name":"Futsal","slug":"futsal","description":null,
    "created_at":"2026-12-13T10:00:00.000000+07:00",
    "updated_at":"2026-12-13T10:00:00.000000+07:00"}
}}
```

### `GET /api/admin/fields/{field}`

- **Path:** `field` adalah ID model Field.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, field dengan relasi Sport.
- **Error:** `401`, `403`, `404`.

```json
{"status":"success","data":{
  "id":4,"sport_id":1,"name":"Lapangan A","description":null,
  "price_per_hour":150000,"image_url":null,"is_active":true,
  "sport":{"id":1,"name":"Futsal","slug":"futsal","description":null}
}}
```

### `PUT/PATCH /api/admin/fields/{field}`

- **Path:** `field` adalah ID model Field.
- **Body opsional:** `sport_id` integer yang ada; `name` string max 255; `description` string/null; `price_per_hour` integer >= 0; `image_url` URL max 255/null; `is_active` boolean. Setiap field boleh dihilangkan.
- **Request:**

```json
{"price_per_hour":175000,"is_active":false}
```

- **Sukses:** HTTP `200`, field terbaru beserta Sport.
- **Error:** `401`, `403`, `404`, `422`.

```json
{"status":"success","data":{
  "id":4,"sport_id":1,"name":"Lapangan A","description":null,
  "price_per_hour":175000,"image_url":null,"is_active":false,
  "sport":{"id":1,"name":"Futsal","slug":"futsal","description":null}
}}
```

### `DELETE /api/admin/fields/{field}`

- **Path/body:** ID Field; tanpa body.
- **Sukses:** HTTP `204`, tanpa body.
- **Error:** `401`, `403`, `404`; `409` jika field memiliki riwayat booking.

```json
{"status":"error","message":"Lapangan tidak dapat dihapus karena memiliki riwayat booking."}
```

## 7. Modul Operating Hours

`day_of_week` menggunakan ISO weekday: Senin `1` sampai Minggu `7`. Body waktu memakai `HH:mm`. `is_closed` wajib boolean. Jika `is_closed` false, `open_time` dan `close_time` wajib; jika true, keduanya boleh tidak dikirim/null.

### `GET /api/operating-hours`

- **Akses/controller:** publik; `Api\OperatingHourController@index`.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`; semua jadwal terurut berdasarkan field dan hari, termasuk hari yang ditutup. Relasi hanya `field.id` dan `field.name`.
- **Error:** tidak ada error bisnis eksplisit; kegagalan server `500`.

```json
{"status":"success","data":[{
  "id":8,"field_id":4,"day_of_week":1,
  "open_time":"08:00:00","close_time":"22:00:00","is_closed":false,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00",
  "field":{"id":4,"name":"Lapangan A"}
}]}
```

### `GET /api/admin/operating-hours`

- **Akses:** admin. Response dan data sama dengan endpoint publik.
- **Request:** tanpa query/body.
- **Error:** `401`, `403`.

**Sukses:** HTTP `200`, format `data` sama dengan contoh `GET /api/operating-hours`.

```json
{"status":"success","data":[{
  "id":8,"field_id":4,"day_of_week":1,"open_time":"08:00:00",
  "close_time":"22:00:00","is_closed":false,
  "field":{"id":4,"name":"Lapangan A"}
}]}
```

### `POST /api/admin/operating-hours`

- **Body wajib:** `field_id` integer yang ada; `day_of_week` integer 1–7; `is_closed` boolean; `open_time` dan `close_time` memakai format `H:i` dan wajib kecuali `is_closed=true`.
- **Validasi tambahan:** jika buka, `open_time` harus lebih awal dari `close_time`.
- **Request:**

```json
{
  "field_id": 4,
  "day_of_week": 1,
  "open_time": "08:00",
  "close_time": "22:00",
  "is_closed": false
}
```

- **Sukses:** HTTP `201`, record jam operasional.
- **Error:** `401`, `403`, `422` untuk input/rentang waktu invalid, `409` jika jadwal field-hari sudah ada.

```json
{"status":"success","message":"Jam operasional berhasil ditambahkan.","data":{
  "id":8,"field_id":4,"day_of_week":1,"open_time":"08:00:00",
  "close_time":"22:00:00","is_closed":false,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00"
}}
```

```json
{"status":"error","message":"Jam tutup harus setelah jam buka."}
```

```json
{"status":"error","message":"Jadwal untuk lapangan dan hari tersebut sudah tersedia."}
```

### `PUT /api/admin/operating-hours/{fieldId}/{day}`

- **Path:** `fieldId` dan `day` numerik; `day` harus 1–7.
- **Body:** `open_time`, `close_time`, `is_closed` mengikuti aturan POST di atas.
- **Request:**

```json
{"open_time":"09:00","close_time":"21:00","is_closed":false}
```

- **Perilaku:** melakukan update atau membuat jadwal untuk field/hari itu jika belum ada.
- **Sukses:** HTTP `200`.
- **Error:** `401`, `403`, `422` untuk hari/rentang/body invalid, `404` jika field tidak ada. Tidak ada jadwal existing bukan error.

```json
{"status":"success","message":"Jam operasional berhasil diperbarui.","data":{
  "id":8,"field_id":4,"day_of_week":1,"open_time":"09:00:00",
  "close_time":"21:00:00","is_closed":false,
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:05:00.000000+07:00"
}}
```

## 8. Modul Customer Bookings

### `POST /api/bookings`

- **Auth/controller:** Sanctum; `Api\BookingController@store`.
- **Body wajib:** `field_id` integer yang ada; `booking_date` format `Y-m-d` hari ini atau mendatang; `start_time` format `H:i`; `duration_hours` integer 1–4.
- **Body opsional:** tidak ada. `end_time`, `user_id`, `status`, harga, dan expiry dihitung/ditentukan backend.
- **Aturan tambahan:** field harus aktif; jam booking harus berada pada 08:00–22:00 dan di dalam jam operasional field; untuk hari ini, start harus masih di masa depan. Booking baru berstatus `pending`, dengan expiry 15 menit.
- **Request:**

```json
{
  "field_id": 4,
  "booking_date": "2026-12-14",
  "start_time": "09:00",
  "duration_hours": 2
}
```

- **Sukses:** HTTP `201`; `data` booking berisi field dan sport.
- **Error:** `401`, `422` (validasi termasuk `field_id` tidak ditemukan atau waktu/jam operasional invalid), `404` jika field menjadi tidak tersedia/nonaktif setelah validasi, `409` (jadwal overlap).

```json
{
  "status":"success",
  "message":"Booking berhasil dibuat. Silakan selesaikan pembayaran dalam 15 menit.",
  "data":{
    "id":31,"booking_code":"BK-20261213-ABC123","user_id":12,"field_id":4,
    "booking_date":"2026-12-14","start_time":"09:00:00","end_time":"11:00:00",
    "duration_hours":2,"total_price":300000,"status":"pending",
    "expires_at":"2026-12-13T10:15:00.000000+07:00",
    "field":{"id":4,"sport_id":1,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}}
  }
}
```

```json
{"status":"error","message":"Jadwal lapangan sudah dipesan. Silakan pilih waktu lain."}
```

### `GET /api/my-bookings`

- **Auth:** wajib; tanpa query/body.
- **Perilaku:** semua booking milik pengguna token, terbaru dahulu; tidak dipaginasi. Memuat field/sport dan payment.
- **Sukses:** HTTP `200`.

```json
{"status":"success","message":"Riwayat booking berhasil diambil.","data":[{
  "id":31,"booking_code":"BK-20261213-ABC123","user_id":12,"field_id":4,
  "booking_date":"2026-12-14","start_time":"09:00:00","end_time":"11:00:00",
  "duration_hours":2,"total_price":300000,"status":"pending",
  "expires_at":"2026-12-13T10:15:00.000000+07:00",
  "created_at":"2026-12-13T10:00:00.000000+07:00",
  "updated_at":"2026-12-13T10:00:00.000000+07:00",
  "field":{"id":4,"sport_id":1,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}},
  "payment":null
}]}
```

- **Error:** `401`; data pengguna lain tidak dikembalikan.

### `GET /api/bookings/{id}`

- **Path:** ID booking; auth wajib.
- **Perilaku:** hanya booking milik pengguna token; memuat field/sport, payment, dan `status_logs` berurutan.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, `data` berisi detail booking.
- **Error:** `401`, `404` jika tidak ada atau bukan milik pengguna.

```json
{"status":"success","message":"Detail booking berhasil diambil.","data":{
  "id":31,"booking_code":"BK-20261213-ABC123","user_id":12,"field_id":4,
  "booking_date":"2026-12-14","start_time":"09:00:00","end_time":"11:00:00",
  "duration_hours":2,"total_price":300000,"status":"pending",
  "expires_at":"2026-12-13T10:15:00.000000+07:00",
  "field":{"id":4,"sport_id":1,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}},
  "payment":null,
  "status_logs":[{"id":55,"booking_id":31,"user_id":12,"old_status":null,
    "new_status":"pending","note":"Booking dibuat."}]
}}
```

### `POST /api/bookings/{id}/cancel`

- **Path:** ID booking; auth wajib. Tanpa body.
- **Aturan:** hanya booking milik pengguna dengan status `pending`; booking dengan payment `success` tidak dapat dibatalkan.
- **Sukses:** HTTP `200`; `data` berisi booking terbaru.
- **Error:** `401`, `404` jika bukan milik pengguna/tidak ada, `422` jika status atau payment tidak mengizinkan pembatalan.

```json
{"status":"success","message":"Booking berhasil dibatalkan.","data":{
  "id":31,"booking_code":"BK-20261213-ABC123","status":"cancelled",
  "user_id":12,"field_id":4
}}
```

## 9. Modul Admin Bookings

### `GET /api/admin/bookings`

- **Auth:** admin.
- **Query opsional:** `status` salah satu dari lima status booking; `booking_date` format `Y-m-d`; `field_id` integer yang ada; `per_page` integer 1–100 (default 15).
- **Request contoh:** `GET /api/admin/bookings?status=pending&booking_date=2026-12-14&field_id=4&per_page=20`.
- **Sukses:** HTTP `200`, paginator Laravel. Relasi yang dikirim mencakup user terbatas (id/name/email), field/sport, payment terpilih, dan status logs/user.
- **Error:** `401`, `403`, `422` untuk filter invalid.

```json
{"status":"success","data":{
  "current_page":1,"data":[{
    "id":31,"booking_code":"BK-20261213-ABC123","status":"pending",
    "user":{"id":12,"name":"Nama Customer","email":"customer@example.test"},
    "field":{"id":4,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}},
    "payment":null
  }],"per_page":20,"total":1,"last_page":1
}}
```

### `GET /api/admin/bookings/{booking}`

- **Path:** ID numeric; auth admin.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`, booking beserta relasi user, field/sport, payment, dan status logs.
- **Error:** `401`, `403`, `404`.

```json
{"status":"success","data":{
  "id":31,"booking_code":"BK-20261213-ABC123","status":"confirmed",
  "user":{"id":12,"name":"Nama Customer","email":"customer@example.test"},
  "field":{"id":4,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}},
  "payment":null,"status_logs":[]
}}
```

### `PATCH /api/admin/bookings/{booking}/status`

- **Body wajib:** `status` hanya `cancelled` atau `completed`.
- **Aturan transisi:** `pending → cancelled`; `confirmed → completed` hanya setelah waktu booking berakhir. Booking dengan payment `success` tidak dapat dibatalkan. Transisi lain ditolak. Perubahan mencatat aktor di status log.
- **Request:**

```json
{"status":"cancelled"}
```

- **Sukses:** HTTP `200`, booking dengan relasi.
- **Error:** `401`, `403`, `404`, `422` untuk status invalid/transisi yang tidak diizinkan.

```json
{"status":"success","message":"Status booking berhasil diperbarui.","data":{
  "id":31,"booking_code":"BK-20261213-ABC123","status":"cancelled",
  "user":{"id":12,"name":"Nama Customer","email":"customer@example.test"},
  "field":{"id":4,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}},
  "payment":null,
  "status_logs":[{
    "id":56,"booking_id":31,"user_id":1,"old_status":"pending",
    "new_status":"cancelled","note":"Booking dibatalkan oleh admin.",
    "user":{"id":1,"name":"Admin","email":"admin@example.test"}
  }]
}}
```

## 10. Modul Payments

### `POST /api/payments/simulate`

- **Auth/controller:** Sanctum; `Api\PaymentController@simulate`.
- **Environment:** hanya `local` dan `testing`. Di environment lain endpoint mengembalikan `403`.
- **Body wajib:** `booking_id` integer; `payment_method` string max 50.
- **Validasi metode:** tidak ada allowlist; backend menerima string sesuai batas tersebut. Nilai ini bukan bukti integrasi metode pembayaran sungguhan.
- **Request:**

```json
{"booking_id":31,"payment_method":"simulation"}
```

- **Perilaku:** booking harus milik token, `pending`, belum melewati `expires_at`, dan belum memiliki payment. Simulasi membuat payment `success`, mengubah booking menjadi `confirmed`, dan menulis status log.
- **Sukses:** HTTP `201`. Pesan response secara eksplisit menyatakan ini bukan transaksi pembayaran sungguhan.

```json
{
  "status":"success",
  "message":"Simulasi pembayaran berhasil; ini bukan transaksi pembayaran sungguhan.",
  "data":{
    "id":8,"booking_id":31,"payment_method":"simulation","amount":300000,
    "status":"success","reference_code":"SIM-20261213100000-ABC123",
    "paid_at":"2026-12-13T10:00:00.000000+07:00",
    "booking":{"booking_code":"BK-20261213-ABC123","status":"confirmed"}
  }
}
```

- **Error:** `401`; `403` jika environment bukan local/testing; `404` jika booking tidak ditemukan/bukan milik pengguna; `409` jika status, expiry, atau payment existing tidak mengizinkan; `422` untuk body invalid.

## 11. Modul Admin Dashboard

### `GET /api/admin/dashboard`

- **Auth/controller:** admin; `Admin\ReportController@dashboard`.
- **Request:** tanpa query/body.
- **Sukses:** HTTP `200`. Jumlah booking untuk setiap status; `successful_payments` dan `total_revenue` hanya berdasarkan payment berstatus `success` (dashboard tidak membatasi tanggal).
- **Error:** `401`, `403`.

```json
{"status":"success","data":{
  "total_bookings":10,"pending_bookings":2,"confirmed_bookings":1,
  "completed_bookings":4,"cancelled_bookings":2,"expired_bookings":1,
  "successful_payments":5,"total_revenue":750000
}}
```

## 12. Modul Revenue Reports

### `GET /api/admin/reports/revenue`

- **Auth:** admin.
- **Query wajib:** `start_date` dan `end_date`, keduanya format `Y-m-d`; `end_date` harus sama atau setelah `start_date`.
- **Perhitungan:** hanya payment `success` dengan `paid_at` tidak null; rentang tanggal inklusif berdasarkan WIB (query memakai batas awal tanggal mulai dan awal hari setelah tanggal akhir). Rekap dibuat per field dan per sport.
- **Request contoh:** `GET /api/admin/reports/revenue?start_date=2026-12-01&end_date=2026-12-13`.
- **Sukses:** HTTP `200`.

```json
{"status":"success","data":{
  "start_date":"2026-12-01","end_date":"2026-12-13","timezone":"Asia/Jakarta",
  "successful_transactions":2,"total_revenue":450000,
  "revenue_by_field":[{"field_id":4,"field_name":"Lapangan A","successful_transactions":2,"revenue":450000}],
  "revenue_by_sport":[{"sport_id":1,"sport_name":"Futsal","successful_transactions":2,"revenue":450000}]
}}
```

- **Error:** `401`, `403`, `422` jika tanggal hilang, format salah, atau rentang terbalik.

## 13. Modul Payment History

### `GET /api/admin/payments`

- **Auth:** admin.
- **Query opsional:** `status` salah satu `pending`, `success`, `failed`; `payment_date` format `Y-m-d`; `per_page` integer 1–100 (default 15).
- **Catatan filter:** `payment_date` pada implementasi memfilter `payments.created_at`, bukan `paid_at`.
- **Request contoh:** `GET /api/admin/payments?status=success&payment_date=2026-12-13&per_page=25`.
- **Sukses:** HTTP `200`, paginator Laravel. Payment mencakup booking, customer terbatas (id/name/email), field, dan sport; password/token tidak dimuat.
- **Error:** `401`, `403`, `422` untuk query invalid.

```json
{"status":"success","data":{
  "current_page":1,"data":[{
    "id":8,"booking_id":31,"payment_method":"simulation","amount":300000,
    "status":"success","reference_code":"SIM-20261213100000-ABC123",
    "paid_at":"2026-12-13T10:00:00.000000+07:00",
    "booking":{
      "id":31,"booking_code":"BK-20261213-ABC123","status":"confirmed",
      "user":{"id":12,"name":"Nama Customer","email":"customer@example.test"},
      "field":{"id":4,"name":"Lapangan A","sport":{"id":1,"name":"Futsal"}}
    }
  }],"per_page":25,"total":1,"last_page":1
}}
```

## 14. Aturan bisnis dan akses

- **Status booking:** `pending`, `confirmed`, `cancelled`, `completed`, `expired`. Booking baru `pending`; payment simulasi berhasil mengubahnya menjadi `confirmed`; customer hanya dapat membatalkan booking pending; admin hanya dapat membatalkan pending atau menyelesaikan confirmed yang waktunya sudah lewat.
- **Status payment:** `pending`, `success`, `failed`. Payment simulasi menyimpan `success`. Status API umum seperti `status: "success"` di envelope bukan status payment.
- **Batas pembayaran:** booking memiliki expiry 15 menit. Scheduler menjalankan `bookings:expire-pending` setiap menit; perubahan menjadi `expired` dapat mengikuti cadence scheduler. Payment simulasi menolak booking yang sudah mencapai expiry.
- **Bentrok jadwal:** PostgreSQL exclusion constraint melindungi booking `pending`/`confirmed` untuk field/tanggal yang sama. Rentang waktu menggunakan batas akhir eksklusif, sehingga jadwal bersebelahan tidak bentrok. Konflik dikembalikan sebagai `409`.
- **Jam operasional:** booking harus pada 08:00–22:00 serta di dalam jam operasional field. Input jam operasional admin menerima `HH:mm`, hari ISO 1–7, dan jam buka harus sebelum jam tutup bila field tidak tutup.
- **Hak akses:** route admin mewajibkan Sanctum dan role `admin`; route booking/payment memerlukan Sanctum dan membatasi data berdasarkan user token. Register publik hanya membuat customer. Tidak ada endpoint API untuk memilih role admin; provisioning tersedia melalui command tepercaya `users:promote-admin {email}`.
- **Pembayaran:** endpoint hanya simulator local/testing, bukan bank atau payment gateway sungguhan. `payment_method` tidak memiliki allowlist.
- **Harga/mata uang:** nominal dikirim sebagai integer `price_per_hour`, `total_price`, atau `amount`. **PERLU KONFIRMASI:** kode tidak menetapkan kode mata uang atau format tampilan.

## 15. Panduan integrasi frontend

1. Ambil katalog `GET /api/sports`, `GET /api/fields`, dan `GET /api/operating-hours`.
2. Register atau login. Ambil `data.token` dan kirim sebagai `Authorization: Bearer <token>` pada route terlindungi.
3. Buat booking dengan `field_id`, tanggal, jam mulai, dan durasi. Backend mengembalikan `booking_code`, status, harga, dan `expires_at`.
4. Tangani `422` untuk input/jam operasional, `404` untuk field tidak tersedia, serta `409` untuk jadwal bentrok.
5. Untuk local/testing saja, panggil `/api/payments/simulate`. Ini tidak membuat transaksi bank sungguhan. Dalam production, endpoint ini mengembalikan `403`.
6. Ambil status terbaru melalui `/api/my-bookings` atau `/api/bookings/{id}`.
7. Untuk membatalkan, panggil `/api/bookings/{id}/cancel`; logout dengan `/api/logout`.

Contoh PowerShell (placeholder, jangan isi kredensial nyata di source control):

```powershell
$Base = 'http://localhost:8000/api'
$Headers = @{ Accept = 'application/json' }

$LoginBody = @{
    email = '<email>'
    password = '<password>'
} | ConvertTo-Json

$Login = Invoke-RestMethod -Method Post -Uri "$Base/login" `
    -Headers $Headers -ContentType 'application/json' -Body $LoginBody

$Headers.Authorization = "Bearer $($Login.data.token)"

$BookingBody = @{
    field_id = 4
    booking_date = (Get-Date).AddDays(1).ToString('yyyy-MM-dd')
    start_time = '09:00'
    duration_hours = 1
} | ConvertTo-Json

$Booking = Invoke-RestMethod -Method Post -Uri "$Base/bookings" `
    -Headers $Headers -ContentType 'application/json' -Body $BookingBody

Invoke-RestMethod -Method Get -Uri "$Base/my-bookings" -Headers $Headers
```

Jangan menganggap semua error memakai bentuk JSON yang sama. Tangani setidaknya:

- `401`: token tidak ada, invalid, atau expired; minta login ulang.
- `403`: pengguna terautentikasi tetapi bukan admin, atau fitur simulasi tidak tersedia di environment.
- `404`: resource tidak ada/tidak dimiliki pengguna; periksa ID dan akses.
- `409`: konflik jadwal, resource yang masih digunakan, atau operasi booking/payment yang tidak cocok dengan status saat ini.
- `422`: tampilkan error per field dari `errors`; jangan hanya menampilkan `message`.
- `500`: tampilkan pesan umum dan correlation/reference ID jika disediakan middleware di masa depan; jangan tampilkan stack trace kepada pengguna.

Bearer token dikeluarkan langsung oleh API dan tidak ada route refresh. Kebijakan persistensi token lintas refresh browser **PERLU KONFIRMASI** dengan desain keamanan aplikasi yang mengintegrasikan API.

## 16. Panduan pengujian

Contoh berikut ditujukan untuk environment local/testing. `POST /bookings`, simulasi payment, cancellation, dan operasi admin menulis data; jangan jalankan pada database production.

```powershell
$Base = 'http://localhost:8000/api'
Invoke-RestMethod -Method Get -Uri "$Base/health" -Headers @{ Accept = 'application/json' }
Invoke-RestMethod -Method Get -Uri "$Base/fields?sport=futsal&max_price=200000"
```

Untuk login dan request terautentikasi, gunakan contoh PowerShell pada bagian sebelumnya. Contoh simulasi lokal:

```powershell
$PaymentBody = @{
    booking_id = $Booking.data.id
    payment_method = 'simulation'
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "$Base/payments/simulate" `
    -Headers $Headers -ContentType 'application/json' -Body $PaymentBody
```

Postman: set base URL ke `http://localhost:8000/api`, pilih **Authorization → Bearer Token** untuk route terlindungi, dan kirim body sebagai raw JSON. Gunakan hanya database pengujian yang terisolasi untuk operasi yang mengubah data.

## 17. Catatan `PERLU KONFIRMASI`

- Domain production aktual dan apakah API akan memiliki version prefix belum ditentukan; route saat ini tidak memakai prefix versi.
- Kode mata uang untuk nominal belum ditetapkan dalam kontrak API.
- Tidak ada daftar metode pembayaran resmi atau payment gateway; `payment_method` hanyalah string pada simulator.
- Tidak ada endpoint khusus untuk ketersediaan slot real-time; frontend perlu membaca jam operasional dan menangani konflik `409`.
- Operasi booking memiliki batas tetap 08:00–22:00 selain konfigurasi jam per lapangan. Pastikan aturan tetap ini sesuai kebijakan operasional.
- Framework `/up` adalah health route di luar API JSON dan tidak termasuk hitungan 31 route API.

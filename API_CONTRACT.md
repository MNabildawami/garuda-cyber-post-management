# API CONTRACT — GARUDA CYBER POST MANAGEMENT

**Project:** Technical Test Programmer — PT Garuda Cyber Indonesia

**Backend:** Laravel 13

**Authentication:** Laravel Sanctum

**Database:** MySQL

**Contract Status:** FROZEN

---

## 1. Base URL

Development:

```text
http://127.0.0.1:8000/api
```

Semua request menggunakan format JSON.

Header umum:

```http
Accept: application/json
Content-Type: application/json
```

Untuk endpoint yang dilindungi autentikasi:

```http
Authorization: Bearer {token}
```

Token diperoleh melalui endpoint Login.

---

## 2. Authentication Endpoints

### 2.1 Register

**Endpoint:** `POST /api/register`

**Authentication:** Public

**Success Status:** `201 Created`

Request:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "Password123!",
  "password_confirmation": "Password123!"
}
```

Validasi:

- `name`: required, string, maksimal 255 karakter.

- `email`: required, email, maksimal 255 karakter, unique.

- `password`: required, minimal 8 karakter, harus dikonfirmasi.

Success Response:

```json
{
  "message": "Registration successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Example User",
      "email": "user@example.com"
    }
  }
}
```

Register tidak mengembalikan token. Pengguna harus melakukan login setelah registrasi.

### 2.2 Login

**Endpoint:** `POST /api/login`

**Authentication:** Public

**Success Status:** `200 OK`

Request:

```json
{
  "email": "user@example.com",
  "password": "Password123!"
}
```

Success Response:

```json
{
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Example User",
      "email": "user@example.com"
    },
    "token": "{sanctum_token}",
    "token_type": "Bearer"
  }
}
```

Invalid credentials:

```json
{
  "message": "Invalid credentials"
}
```

Status: `401 Unauthorized`.

### 2.3 Logout

**Endpoint:** `POST /api/logout`

**Authentication:** Required

**Success Status:** `200 OK`

Header:

```http
Authorization: Bearer {token}
```

Success Response:

```json
{
  "message": "Logout successful"
}
```

Logout menghapus token aktif milik pengguna dari tabel `personal_access_tokens`.

Token yang sudah dicabut tidak dapat digunakan kembali.

### 2.4 Get Authenticated User

**Endpoint:** `GET /api/user`

**Authentication:** Required

**Success Status:** `200 OK`

Mengembalikan informasi pengguna yang sedang login.

---

## 3. Post Management Endpoints

Semua endpoint Post memerlukan autentikasi Sanctum.

| Method | Endpoint | Fungsi | Success |
|---|---|---|---:|
| GET | `/api/posts` | Daftar Post | 200 |
| POST | `/api/posts` | Membuat Post | 201 |
| GET | `/api/posts/{id}` | Detail Post | 200 |
| PUT | `/api/posts/{id}` | Memperbarui Post | 200 |
| DELETE | `/api/posts/{id}` | Menghapus Post | 200 |

### 3.1 List Posts

**Endpoint:** `GET /api/posts`

**Authentication:** Required

Query parameters:

| Parameter | Default | Ketentuan |
|---|---:|---|
| `page` | 1 | Halaman pagination |
| `per_page` | 10 | Hanya menerima 5 atau 10 |

Contoh:

```http
GET /api/posts?per_page=10&page=1
```

Success Response:

```json
{
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "title": "Example Post",
      "content": "Example content.",
      "user": {
        "id": 1,
        "name": "Example User"
      },
      "created_at": "2026-12-03T10:00:00.000000Z",
      "updated_at": "2026-12-03T10:00:00.000000Z"
    }
  ],
  "links": {
    "first": "...",
    "last": "...",
    "prev": null,
    "next": "..."
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 2,
    "per_page": 10,
    "to": 10,
    "total": 11
  }
}
```

Pagination dikerjakan oleh Laravel menggunakan Eloquent `paginate()`.

Daftar diurutkan dari Post terbaru.

Semua pengguna yang sudah login dapat melihat daftar Post.

### 3.2 Create Post

**Endpoint:** `POST /api/posts`

**Authentication:** Required

**Success Status:** `201 Created`

Request:

```json
{
  "title": "My First Post",
  "content": "This is the post content."
}
```

Validasi:

- `title`: required, string, maksimal 255 karakter.

- `content`: required, string.

`user_id` tidak perlu dikirim oleh frontend.

Backend mengambil pemilik Post dari pengguna yang terautentikasi.

Success Response:

```json
{
  "data": {
    "id": 2,
    "user_id": 1,
    "title": "My First Post",
    "content": "This is the post content.",
    "user": {
      "id": 1,
      "name": "Example User"
    },
    "created_at": "...",
    "updated_at": "..."
  }
}
```

### 3.3 Post Detail

**Endpoint:** `GET /api/posts/{id}`

**Authentication:** Required

**Success Status:** `200 OK`

Contoh:

```http
GET /api/posts/2
```

Success Response menggunakan struktur `data` yang sama dengan satu item pada daftar Post.

Semua pengguna terautentikasi dapat melihat detail Post.

### 3.4 Update Post

**Endpoint:** `PUT /api/posts/{id}`

**Authentication:** Required

**Success Status:** `200 OK`

Request:

```json
{
  "title": "Updated Post Title",
  "content": "Updated post content."
}
```

Aturan:

- Hanya pemilik Post yang boleh mengubah Post.

- Policy memeriksa kecocokan `user.id` dengan `post.user_id`.

- Pengguna lain menerima `403 Forbidden`.

- Field `user_id` tidak dapat diubah melalui payload.

Success Response menggunakan struktur `data` yang sama dengan satu item pada daftar Post.

### 3.5 Delete Post

**Endpoint:** `DELETE /api/posts/{id}`

**Authentication:** Required

**Success Status:** `200 OK`

Contoh:

```http
DELETE /api/posts/2
```

Success Response:

```json
{
  "message": "Post deleted successfully"
}
```

Aturan:

- Hanya pemilik Post yang dapat menghapus.

- Pengguna lain mendapatkan `403 Forbidden`.

- Post yang tidak ditemukan menghasilkan `404 Not Found`.

---

## 4. Post Resource Structure

Representasi data Post:

| Field | Type | Keterangan |
|---|---|---|
| `id` | integer | ID Post |
| `user_id` | integer | ID pemilik |
| `title` | string | Judul |
| `content` | string | Isi Post |
| `user.id` | integer | ID user pemilik |
| `user.name` | string | Nama pemilik |
| `created_at` | datetime | Waktu pembuatan |
| `updated_at` | datetime | Waktu pembaruan |

Relasi `user` disertakan oleh endpoint Post yang memuat relasi pengguna.

---

## 5. HTTP Status Codes

| Status | Kondisi |
|---:|---|
| 200 | Operasi berhasil |
| 201 | Register atau Create berhasil |
| 401 | Belum login atau token tidak valid |
| 403 | Bukan pemilik Post |
| 404 | Post tidak ditemukan |
| 422 | Validasi request gagal |

Validasi gagal mengembalikan response JSON dengan `message` dan `errors` berisi detail kesalahan field.

---

## 6. Security & Authorization Rules

1. Register dan Login merupakan endpoint publik.

2. Logout, User, dan seluruh Post endpoint dilindungi `auth:sanctum`.

3. Password disimpan dalam bentuk hash.

4. Token autentikasi menggunakan Laravel Sanctum.

5. `user_id` Post selalu berasal dari authenticated user.

6. Pengguna hanya boleh update dan delete Post miliknya sendiri.

7. Pengguna terautentikasi dapat membaca Post milik pengguna lain.

8. Validasi dilakukan pada backend melalui Form Request atau request validation.

---

## 7. Pagination Rules

Pagination menggunakan Laravel Eloquent:

```php
Post::query()
    ->with('user')
    ->latest()
    ->paginate($perPage);
```

Ketentuan:

- Default: 10 data per halaman.

- `per_page=5`: valid.

- `per_page=10`: valid.

- `per_page=7`: tidak valid, HTTP 422.

- Metadata pagination dikembalikan melalui `meta`.

- Navigasi halaman dikembalikan melalui `links`.

---

## 8. Automated Test Evidence

Feature Test dijalankan dengan:

```bash
php artisan test
```

Hasil regression test backend terbaru pada Gelombang 2 (5 Desember 2026):

```text
Tests: 19 passed (80 assertions)
Duration: 1.39s
```

Cakupan pengujian:

- Authentication: register, login, invalid credentials, logout, token revocation.

- Post CRUD: list, detail, create, update, delete.

- Ownership: pemilik dan bukan pemilik.

- Authentication middleware: request tanpa token.

- Validation: payload invalid.

- Missing resource: 404.

- Pagination: default 10, pilihan 5, halaman berikutnya.

Automated testing menggunakan SQLite in-memory sesuai konfigurasi PHPUnit.

---

## 9. API Contract Status

**Current Status: FROZEN**

Status `FROZEN` berlaku untuk kontrak API pada versi submission ini. Apabila perubahan kontrak diusulkan, pemeriksaan berikut harus dilakukan kembali:

- Dokumentasi endpoint dan response diperiksa.

- Pengujian manual endpoint utama selesai.

- Feature Test berhasil.

- Tidak ada perubahan kontrak yang diperlukan.

Setelah status FROZEN, frontend Next.js harus menggunakan kontrak ini sebagai acuan integrasi.

# Garuda Cyber — Post Management Frontend

Frontend aplikasi **Post Management System** yang dikembangkan untuk Technical Test Programmer PT Garuda Cyber Indonesia.

Aplikasi ini dibangun menggunakan Next.js App Router dan TypeScript. Frontend berkomunikasi dengan Laravel REST API untuk menjalankan proses autentikasi dan pengelolaan Post.

Dokumentasi utama instalasi dan arsitektur proyek tersedia pada [README.md](../README.md).

## 1. Technology Stack

| Technology | Version |
|---|---|
| Next.js | 16.5.0 |
| React | 19.3.1 |
| TypeScript | 5.x |
| Tailwind CSS | 4.3.3 |
| DaisyUI | 5.x |
| ESLint | 10.x |
| Node.js | 26.14.0 (versi runtime baseline) |
| npm | 11.21.3 (versi runtime baseline) |

## 2. Main Features

### Authentication
- User registration.
- User login menggunakan email dan password.
- Token-based authentication menggunakan Laravel Sanctum.
- Logout dengan mencabut token aktif melalui Laravel API.
- Pemulihan sesi autentikasi ketika halaman di-refresh.

### Post Management
- Menampilkan daftar Post.
- Melihat detail Post.
- Membuat Post baru.
- Mengedit Post milik sendiri.
- Menghapus Post milik sendiri.
- Pagination server-side dengan pilihan 5 atau 10 Post per halaman.

### User Interface
- Menggunakan Tailwind CSS dan DaisyUI.
- Loading state dan error handling.
- Form validation.
- Empty state ketika belum ada Post.
- Kontrol Edit dan Delete berdasarkan kepemilikan Post.

## 3. Project Structure

```text
nextjs/
├── public/
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── posts/
│   │   │   ├── create/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── edit/
│   │   │           └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── lib/
│   │   ├── api.ts
│   │   └── posts.ts
│   ├── providers/
│   │   └── AuthProvider.tsx
│   └── types/
│       ├── auth.ts
│       └── post.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 4. Application Routes

| Route | Description |
|---|---|
| `/` | Dashboard dan daftar Post |
| `/login` | Halaman login |
| `/register` | Halaman registrasi |
| `/posts/create` | Form membuat Post |
| `/posts/[id]` | Detail Post |
| `/posts/[id]/edit` | Form mengedit Post |

Dashboard utama aplikasi berada pada route `/`.

## 5. Requirements

Pastikan perangkat sudah memiliki:

- Node.js 26.14.0 sesuai runtime baseline proyek.
- npm 11.21.3 sesuai runtime baseline proyek.
- Git.
- Laravel backend yang sudah dikonfigurasi.
- MySQL yang digunakan oleh Laravel backend.

## 6. Installation

Pastikan repository sudah di-clone dan buka folder frontend:

```powershell
cd nextjs
```

Install dependency berdasarkan lockfile:

```powershell
npm ci
```

Buat file environment lokal:

```powershell
Copy-Item .env.example .env.local
```

Perintah copy tersebut digunakan saat pertama kali membuat file. Jangan menimpa `.env.local` yang sudah memiliki konfigurasi pribadi.

## 7. Environment Configuration

Buka file `.env.local` dan pastikan konfigurasi berikut tersedia:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

Keterangan:

- `NEXT_PUBLIC_API_BASE_URL` merupakan alamat Laravel REST API.
- Default backend development berjalan pada port `8000`.
- Frontend development berjalan pada port `3000`.

Variabel dengan awalan `NEXT_PUBLIC_` dapat terekspos ke browser. Gunakan hanya untuk konfigurasi yang memang bersifat publik. Jangan menyimpan password, token rahasia, atau API key privat di dalamnya.

Pastikan Laravel backend sudah berjalan dan konfigurasi CORS mengizinkan origin frontend `http://localhost:3000`.

## 8. Running Development Server

Jalankan Laravel backend terlebih dahulu melalui terminal terpisah.

Kemudian, dari direktori `nextjs`, jalankan:

```powershell
npm run dev
```

Buka aplikasi melalui browser:

```text
http://localhost:3000
```

Pastikan backend dapat diakses melalui:

```text
http://127.0.0.1:8000/api
```

## 9. Frontend Quality Checks

Jalankan seluruh pemeriksaan berikut dari direktori `nextjs`.

### ESLint

```powershell
npm run lint
```

Digunakan untuk memeriksa masalah lint pada source code frontend.

### TypeScript

```powershell
npx tsc --noEmit
```

Digunakan untuk memeriksa kesalahan tipe TypeScript tanpa menghasilkan file build.

### Production Build

```powershell
npm run build
```

Digunakan untuk memastikan aplikasi dapat dikompilasi untuk production.

### Production Server

Setelah production build berhasil:

```powershell
npm run start
```

Aplikasi production secara default tersedia pada port `3000`.

## 10. Frontend and Backend Integration

Next.js bertanggung jawab terhadap antarmuka dan interaksi pengguna. Laravel bertanggung jawab terhadap autentikasi, validasi, authorization, pengelolaan data, dan pagination.

Alur komunikasi:

```text
Browser
   |
   v
Next.js App Router
   |
   | HTTP Request
   | Authorization: Bearer Token
   v
Laravel REST API
   |
   v
MySQL Database
```

Implementasi komunikasi API terpusat berada pada:

- `src/lib/api.ts` — HTTP client, token dan penanganan response API.
- `src/lib/posts.ts` — fungsi komunikasi Post API.
- `src/providers/AuthProvider.tsx` — pengelolaan authentication state.

Frontend menggunakan Laravel API Contract sebagai acuan komunikasi endpoint dan response.

Dokumentasi lengkap tersedia di [API_CONTRACT.md](../API_CONTRACT.md).

## 11. Authentication Storage

Token autentikasi disimpan menggunakan browser `sessionStorage`.

Token dikirim melalui header:

```http
Authorization: Bearer {token}
Accept: application/json
```

Penyimpanan token di `sessionStorage` merupakan keputusan implementasi untuk kebutuhan technical test ini, bukan rekomendasi keamanan untuk seluruh aplikasi production.

## 12. Related Documentation

Untuk memahami keseluruhan aplikasi, silakan membaca:

- [Root README — Project Setup and Architecture](../README.md)
- [API Contract — Laravel REST API](../API_CONTRACT.md)

---

**Project:** Garuda Cyber — Post Management System
**Purpose:** Technical Test Programmer
**Company:** PT Garuda Cyber Indonesia
**Frontend:** Next.js App Router
**Backend:** Laravel REST API

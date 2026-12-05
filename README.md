# Garuda Cyber - Post Management System

Aplikasi Post Management yang dikembangkan sebagai bagian dari Technical Test Programmer PT Garuda Cyber Indonesia.

Proyek ini menggunakan Laravel sebagai backend REST API dan Next.js App Router sebagai frontend. Aplikasi menyediakan autentikasi berbasis token, pengelolaan Post (CRUD), pembatasan akses berdasarkan kepemilikan Post, serta server-side pagination.

Panduan setup frontend tersedia di [nextjs/README.md](./nextjs/README.md), sedangkan dokumentasi endpoint dan format respons tersedia di [API_CONTRACT.md](./API_CONTRACT.md).

## Technology Stack

The versions below describe the development and test environment used for this submission.

### Backend

- PHP 8.4.14
- Composer 2.9.1
- Laravel 13.45.0
- Laravel Sanctum 4.5.0
- MySQL 8.4.3
- PHPUnit

### Frontend

- Node.js 26.14.0
- npm 11.21.3
- Next.js 16.5.0 (App Router)
- React 19.3.1
- TypeScript 5.9.3
- Tailwind CSS 4.3.3
- DaisyUI 5.8.3

## Main Features

### Authentication

- User registration.

- User login menggunakan email dan password.

- Token-based authentication menggunakan Laravel Sanctum.

- User logout dengan pencabutan token aktif.

- Pemulihan sesi autentikasi ketika halaman di-refresh.

### Post Management

- Menampilkan daftar Post.

- Menampilkan detail Post.

- Membuat Post baru.

- Memperbarui Post.

- Menghapus Post.

- Menampilkan informasi pemilik Post.

### Authorization

- Semua endpoint Post memerlukan autentikasi.

- User yang sudah login dapat melihat Post milik pengguna lain.

- User hanya dapat memperbarui dan menghapus Post miliknya sendiri.

- Backend memvalidasi kepemilikan menggunakan Laravel Policy.

- Frontend menyesuaikan tampilan kontrol berdasarkan kepemilikan Post.

### Pagination

- Pagination diproses di backend menggunakan Laravel Eloquent.

- Default: 10 Post per halaman.

- Pilihan ukuran halaman: 5 atau 10 Post.

- Navigasi halaman menggunakan metadata pagination dari API.

## Project Structure

```text
garuda-cyber-post-management/
|
+-- laravel/
|   +-- app/
|   +-- bootstrap/
|   +-- config/
|   +-- database/
|   +-- routes/
|   +-- tests/
|   +-- .env.example
|   +-- composer.json
|
+-- nextjs/
|   +-- public/
|   +-- src/
|       +-- app/
|       |   +-- login/
|       |   +-- register/
|       |   +-- posts/
|       |       +-- create/
|       |       +-- [id]/
|       |           +-- edit/
|       +-- lib/
|       |   +-- api.ts
|       |   +-- posts.ts
|       +-- providers/
|       |   +-- AuthProvider.tsx
|       +-- types/
|           +-- auth.ts
|           +-- post.ts
|   +-- .env.example
|   +-- package.json
|
+-- API_CONTRACT.md
+-- README.md
```

## System Architecture

The application uses a separated frontend and backend architecture.

```text
+---------------------------+
|       User / Browser      |
|                           |
|      Next.js Frontend     |
|       localhost:3000      |
+-------------+-------------+
              |
              | HTTP / JSON
              | Bearer Token
              v
+---------------------------+
|       Laravel REST API    |
|       127.0.0.1:8000      |
|                           |
| - Authentication         |
| - Post CRUD               |
| - Authorization Policy   |
| - Server-side Pagination |
+-------------+-------------+
              |
              v
+---------------------------+
|          MySQL            |
|        garuda_posts       |
+---------------------------+
```

## Requirements

Prepare the following software before running the application:

- PHP 8.3 or newer.

- Composer.

- MySQL 8 or compatible version.

- Node.js and npm.

- Git.

Make sure PHP extensions required by Laravel and the configured database driver are enabled.

## Installation and Setup

The backend and frontend must be run separately.

### 1. Clone Repository

```bash
git clone https://github.com/MNabildawami/garuda-cyber-post-management.git
cd garuda-cyber-post-management
```

### 2. Backend Setup - Laravel

Open a terminal and enter the Laravel directory:

```bash
cd laravel
```

Install PHP dependencies:

```bash
composer install
```

Create the environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

### 3. Configure MySQL Database

Create a MySQL database named:

```text
garuda_posts
```

Example SQL:

```sql
CREATE DATABASE garuda_posts
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Configure the database connection in `laravel/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=garuda_posts
DB_USERNAME=root
DB_PASSWORD=
```

Adjust the database username and password according to your local MySQL configuration.

Run database migrations:

```bash
php artisan migrate
```

Seed the demo accounts and sample posts:

```bash
php artisan db:seed
```

This creates three demo accounts and twelve sample posts. The demo seeder is restricted to the local/testing application environment and the garuda_posts database.

#### Demo Accounts (Local Development)

| Name | Email |
|---|---|
| Andi Pratama | andi.pratama@example.test |
| Siti Rahmawati | siti.rahmawati@example.test |
| Bima Saputra | bima.saputra@example.test |

Password for all three demo accounts: GarudaDemo#2026

These are sample-only credentials and must not be used in production.

### 4. Start Laravel Backend

Run the Laravel development server:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

The backend API will be available at:

```text
http://127.0.0.1:8000/api
```

Keep the backend terminal running.

### 5. Frontend Setup - Next.js

Open another terminal and enter the Next.js directory:

```bash
cd nextjs
```

Install JavaScript dependencies:

```bash
npm ci
```

Create the frontend environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**Linux / macOS:**

```bash
cp .env.example .env.local
```

Configure the API base URL in `nextjs/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

### 6. Start Next.js Frontend

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

Make sure the Laravel backend is running before using the frontend.

## API Overview

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/register` | Register user | No |
| POST | `/login` | Login user | No |
| POST | `/logout` | Logout user | Yes |
| GET | `/user` | Get authenticated user | Yes |

### Post Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/posts` | Get paginated Post list | Yes |
| POST | `/posts` | Create Post | Yes |
| GET | `/posts/{id}` | Get Post detail | Yes |
| PUT | `/posts/{id}` | Update Post | Yes |
| DELETE | `/posts/{id}` | Delete Post | Yes |

For authenticated requests, include the token:

```http
Accept: application/json
Content-Type: application/json
Authorization: Bearer {token}
```

### Pagination Example

```http
GET /api/posts?page=1&per_page=10
```

Supported `per_page` values:

- `5`

- `10`

For complete request and response structures, see [API_CONTRACT.md](./API_CONTRACT.md).

## Testing

### Backend Automated Tests

From the `laravel` directory:

```bash
php artisan test
```

The backend feature tests cover:

- User registration and login.

- Invalid authentication credentials.

- Logout and token revocation.

- Post CRUD operations.

- Post ownership authorization.

- Authentication middleware.

- Request validation.

- Missing Post resources.

- Server-side pagination.

Latest backend regression result recorded during Gelombang 2 (5 December 2026):

```text
19 tests passed
80 assertions
Duration: 1.39s
```

The PHPUnit test configuration uses an SQLite in-memory database.

### Frontend Quality Checks

From the `nextjs` directory:

Run ESLint:

```bash
npm run lint
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

## Manual Integration and Responsive QA

Manual checks were performed with the Laravel API and Next.js frontend running locally:

- Registration and login using a dedicated test account.
- Reading posts, creating a post, updating it, and deleting it as the owner.
- A second account could read another user's post, while Edit and Delete actions were hidden in the frontend.
- Browser pagination was checked with 5 posts per page and page navigation.
- Responsive visual checks covered the dashboard, post detail, create, edit, login, and registration pages at a 393 x 852 px viewport.
- Chrome Incognito DevTools Console showed no application errors or warnings during the responsive checks.

Backend Feature Tests independently verify that cross-owner update and delete requests return HTTP 403.

## Technical Decisions

1. **Separated frontend and backend:** Laravel handles API, business logic, authentication, and database operations. Next.js handles the user interface and communicates with Laravel through HTTP requests.

2. **Token-based authentication:** Laravel Sanctum issues personal access tokens used by the frontend through the Bearer authorization header.

3. **Backend authorization:** Post ownership is enforced by Laravel Policy, so authorization does not depend solely on frontend visibility.

4. **Server-side pagination:** Laravel processes pagination and returns data, navigation links, and metadata to the frontend.

5. **Automated testing:** Backend feature tests use SQLite in-memory to isolate testing from the local MySQL database.

6. **API contract:** `API_CONTRACT.md` documents the endpoint definitions, request validation, response structures, authorization rules, and pagination behavior.

## Security Notes

- Do not commit `.env` or `.env.local`.

- Do not commit application keys, API tokens, passwords, or other credentials.

- Use `.env.example` as the environment configuration template.

- Protected API endpoints require a valid Sanctum token.

- The frontend currently stores the Bearer token in browser `sessionStorage` for the active browser session.

- Because `sessionStorage` is accessible to JavaScript running on the same origin, a Cross-Site Scripting (XSS) vulnerability could expose the token. This is a documented trade-off in the current test implementation and should be reviewed before production deployment.

- The backend independently enforces Post ownership for update and delete operations.

## Project Information

**Project:** Post Management System

**Purpose:** Technical Test Programmer

**Company:** PT Garuda Cyber Indonesia

**Backend:** Laravel REST API

**Frontend:** Next.js App Router

**Database:** MySQL

**Authentication:** Laravel Sanctum



\# Garuda Cyber â€” Post Management System



Aplikasi Post Management yang dikembangkan sebagai bagian dari Technical Test Programmer PT Garuda Cyber Indonesia.



Proyek ini menggunakan Laravel sebagai backend REST API dan Next.js App Router sebagai frontend. Aplikasi menyediakan autentikasi berbasis token, pengelolaan Post (CRUD), pembatasan akses berdasarkan kepemilikan Post, serta server-side pagination.



## Technology Stack



### Backend

- PHP 8.3+

- Laravel 13

- Laravel Sanctum

- MySQL

- PHPUnit



### Frontend

- Node.js

- Next.js 16 (App Router)

- React 19

- TypeScript

- Tailwind CSS 4

- DaisyUI 5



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

garuda-cyber-test/

â”‚

â”œâ”€â”€ laravel/

â”‚   â”œâ”€â”€ app/

â”‚   â”œâ”€â”€ bootstrap/

â”‚   â”œâ”€â”€ config/

â”‚   â”œâ”€â”€ database/

â”‚   â”œâ”€â”€ routes/

â”‚   â”œâ”€â”€ tests/

â”‚   â”œâ”€â”€ .env.example

â”‚   â””â”€â”€ composer.json

â”‚

â”œâ”€â”€ nextjs/

â”‚   â”œâ”€â”€ public/

â”‚   â”œâ”€â”€ src/

â”‚   â”‚   â”œâ”€â”€ app/

â”‚   â”‚   â”œâ”€â”€ providers/
â”‚   â”‚   â”‚   â””â”€â”€ AuthProvider.tsx


â”‚   â”‚   â”œâ”€â”€ lib/

â”‚   â”‚   â””â”€â”€ types/

â”‚   â”œâ”€â”€ .env.example

â”‚   â””â”€â”€ package.json

â”‚

â”œâ”€â”€ API_CONTRACT.md

â””â”€â”€ README.md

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

&#x20;             |

&#x20;             | HTTP / JSON

&#x20;             | Bearer Token

&#x20;             v

+---------------------------+

|       Laravel REST API    |

|       127.0.0.1:8000      |

|                           |

| - Authentication         |

| - Post CRUD               |

| - Authorization Policy   |

| - Server-side Pagination |

+-------------+-------------+

&#x20;             |

&#x20;             v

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

git clone <repository-url>

cd garuda-cyber-test

```



### 2. Backend Setup â€” Laravel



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



### 5. Frontend Setup â€” Next.js



Open another terminal and enter the Next.js directory:



```bash

cd nextjs

```



Install JavaScript dependencies:



```bash

npm install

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



The latest recorded test result:



```text

19 tests passed

80 assertions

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

- The backend independently enforces Post ownership for update and delete operations.



## Project Information



**Project:** Post Management System

**Purpose:** Technical Test Programmer

**Company:** PT Garuda Cyber Indonesia

**Backend:** Laravel REST API

**Frontend:** Next.js App Router

**Database:** MySQL

**Authentication:** Laravel Sanctum

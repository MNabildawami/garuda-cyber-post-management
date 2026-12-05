# Laravel REST API — Post Management

Backend REST API for the Garuda Cyber Post Management application.

## Technology Stack

- PHP 8.3+
- Laravel 13
- Laravel Sanctum 4
- MySQL 8+
- PHPUnit 12

## Features

- User registration, login, and logout.
- Token-based authentication using Laravel Sanctum.
- Post creation, listing, detail, update, and deletion.
- Post ownership authorization using Laravel Policy.
- Server-side pagination with 5 or 10 items per page.
- Request validation using Laravel Form Requests.
- JSON API responses using Laravel API Resources.

## Requirements

- PHP 8.3 or newer.
- Composer 2.x.
- MySQL 8.x or compatible database.
- Required PHP extensions supported by Laravel.
- Git.

## Installation and Setup

Run these commands from the `laravel` directory.

### 1. Install dependencies

```bash
composer install

```

### 2. Configure environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

### 3. Configure MySQL

Create a database named `garuda_posts` in MySQL.

Update the database configuration in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=garuda_posts
DB_USERNAME=root
DB_PASSWORD=
```

Adjust the username and password according to your local MySQL configuration.

Run the migrations:

```bash
php artisan migrate
```

Seed local demo accounts and sample posts:

```bash
php artisan db:seed
```

#### Demo Accounts (Local Development)

| Name | Email |
|---|---|
| Andi Pratama | andi.pratama@example.test |
| Siti Rahmawati | siti.rahmawati@example.test |
| Bima Saputra | bima.saputra@example.test |

Password for all three demo accounts: GarudaDemo#2026

These are sample-only credentials and must not be used in production.

### 4. Start the API server

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Backend URL:

```text
http://127.0.0.1:8000
```

API base URL:

```text
http://127.0.0.1:8000/api
```

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/register` | Public |
| POST | `/api/login` | Public |
| POST | `/api/logout` | Authenticated |
| GET | `/api/user` | Authenticated |

### Post Management

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/posts` | Authenticated |
| POST | `/api/posts` | Authenticated |
| GET | `/api/posts/{id}` | Authenticated |
| PUT | `/api/posts/{id}` | Owner only |
| DELETE | `/api/posts/{id}` | Owner only |

See [API_CONTRACT.md](../API_CONTRACT.md) for request examples, response structures, validation rules, and HTTP status codes.

## Authentication and Authorization

The application uses Laravel Sanctum personal access tokens.

After a successful login, the API returns a Bearer token. Protected endpoints require the token in the Authorization header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

Post ownership is enforced by `PostPolicy`.

- Authenticated users can read posts belonging to other users.
- Only the post owner can update or delete that post.
- Post ownership is assigned from the authenticated user when creating a post.

## Pagination

The post listing endpoint supports:

- Default: 10 items per page.
- `per_page=5`: 5 items per page.
- `per_page=10`: 10 items per page.
- Unsupported page sizes return HTTP 422.

Example:

```text
GET /api/posts?per_page=5&page=1
```

## Running Automated Tests

Run the backend test suite:

```bash
php artisan test
```

The PHPUnit configuration uses an SQLite in-memory database. Automated tests do not require the local MySQL database or a running HTTP server.

Latest recorded regression result:

```text
19 tests passed
80 assertions
Duration: 1.16s
```

## Frontend Integration

The Next.js frontend runs separately from this Laravel backend.

See [nextjs/README.md](../nextjs/README.md) for frontend setup instructions.

The backend CORS configuration allows the local frontend origin:

```text
http://localhost:3000
```

## Security Notes

- Keep `.env` out of version control.
- Use `.env.example` as the environment configuration template.
- Do not expose application keys, passwords, or access tokens.
- Protected API endpoints require valid Sanctum authentication.
- Ownership authorization is enforced by the backend, not only by frontend visibility.

## Related Documentation

- [Main Project README](../README.md)
- [API Contract](../API_CONTRACT.md)
- [Frontend README](../nextjs/README.md)

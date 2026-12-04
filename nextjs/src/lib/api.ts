
import type { LaravelValidationError } from "@/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(
  /\/+$/,
  ""
);

export const AUTH_TOKEN_KEY = "garuda_cyber_auth_token";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

// Membaca token dari sessionStorage.
export function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
}

// Menyimpan token setelah login berhasil.
export function saveAuthToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
}

// Menghapus token setelah logout.
export function clearAuthToken(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

// Fungsi request terpusat untuk Laravel REST API.
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  requiresAuth = false
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi."
    );
  }

  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  if (
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (requiresAuth) {
    const token = getAuthToken();

    if (!token) {
      throw new ApiRequestError(
        "Sesi login tidak ditemukan. Silakan login kembali.",
        401
      );
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const response = await fetch(
    `${API_BASE_URL}${normalizedPath}`,
    {
      ...init,
      headers,
      cache: "no-store",
    }
  );

  const payload: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const errorBody = payload as LaravelValidationError | null;

    throw new ApiRequestError(
      errorBody?.message ??
        `Request gagal dengan status HTTP ${response.status}.`,
      response.status,
      errorBody?.errors
    );
  }

  return payload as T;
}

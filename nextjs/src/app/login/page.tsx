
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { ApiRequestError } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";

export default function LoginPage() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login({
        email,
        password,
      });

      setIsLoggedIn(true);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setErrorMessage(error.message);
        setFieldErrors(error.errors ?? {});
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan. Silakan coba kembali."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200 px-5 py-12">
        <section className="w-full max-w-md rounded-xl border border-base-300 bg-base-100 p-8 shadow-sm">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-2xl text-success">
            ✓
          </div>

          <h1 className="text-2xl font-bold">Login berhasil</h1>

          <p className="mt-3 text-sm leading-6 text-base-content/60">
            Selamat datang kembali. Token autentikasi sudah tersimpan
            untuk sesi browser ini.
          </p>

          <Link href="/" className="btn btn-primary mt-7 w-full">
            Kembali ke halaman utama
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-base-200 px-5 py-12">
      <section className="w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#172554] font-bold text-white">
              G
            </div>

            <div className="text-left">
              <p className="font-bold">Garuda Cyber</p>
              <p className="text-xs text-base-content/50">
                Post Management
              </p>
            </div>
          </Link>
        </div>

        <div className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold">Masuk ke akun</h1>

            <p className="mt-2 text-sm text-base-content/60">
              Masukkan email dan password akun kamu.
            </p>
          </div>

          {errorMessage && (
            <div role="alert" className="alert alert-error mb-5 text-sm">
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">
                <span className="label-text font-medium">Email</span>
              </label>

              <input
                id="email"
                type="email"
                className="input input-bordered w-full"
                placeholder="nama@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />

              {fieldErrors.email?.map((error) => (
                <p key={error} className="mt-1 text-xs text-error">
                  {error}
                </p>
              ))}
            </div>

            <div>
              <label htmlFor="password" className="label">
                <span className="label-text font-medium">Password</span>
              </label>

              <input
                id="password"
                type="password"
                className="input input-bordered w-full"
                placeholder="Masukkan password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              {fieldErrors.password?.map((error) => (
                <p key={error} className="mt-1 text-xs text-error">
                  {error}
                </p>
              ))}
            </div>

            <button
              type="submit"
              className="btn btn-primary mt-3 w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Memproses...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="divider my-5">atau</div>

          <p className="text-center text-sm text-base-content/60">
            Belum memiliki akun?{" "}
            <Link href="/register" className="font-semibold text-primary">
              Daftar
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-base-content/45">
          Garuda Cyber — Post Management System
        </p>
      </section>
    </main>
  );
}

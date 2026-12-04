
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ApiRequestError } from "@/lib/api";
import { createPost } from "@/lib/posts";
import { useAuth } from "@/providers/AuthProvider";

export default function CreatePostPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[]>
  >({});

  // Halaman ini hanya dapat diakses oleh pengguna yang login.
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await createPost({
        title: title.trim(),
        content: content.trim(),
      });

      // Kembali ke dashboard agar daftar Post dimuat ulang.
      router.push("/");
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

  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="ml-3 text-sm text-base-content/60">
          Memeriksa autentikasi...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-base-200 text-base-content">
      <header className="border-b border-base-300 bg-base-100">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172554] text-sm font-bold text-white">
              G
            </div>

            <div>
              <p className="text-sm font-bold">Garuda Cyber</p>
              <p className="text-xs text-base-content/50">
                Post Management
              </p>
            </div>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-10">
        <div className="breadcrumbs mb-5 text-sm text-base-content/50">
          <ul>
            <li>
              <Link href="/">Dashboard</Link>
            </li>
            <li>
              <Link href="/">Postingan</Link>
            </li>
            <li className="font-medium text-base-content">
              Buat postingan
            </li>
          </ul>
        </div>

        <section className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold">
              Buat postingan baru
            </h1>
            <p className="mt-2 text-sm text-base-content/60">
              Isi judul dan konten untuk membuat postingan.
            </p>
          </div>

          {errorMessage && (
            <div role="alert" className="alert alert-error mb-5 text-sm">
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="title" className="label">
                <span className="label-text font-medium">
                  Judul postingan
                </span>
              </label>

              <input
                id="title"
                type="text"
                className="input input-bordered w-full"
                placeholder="Masukkan judul postingan"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={255}
                required
                disabled={isSubmitting}
              />

              <div className="mt-1 flex justify-between gap-3">
                {fieldErrors.title?.map((error) => (
                  <p key={error} className="text-xs text-error">
                    {error}
                  </p>
                ))}
                <p className="ml-auto text-xs text-base-content/50">
                  {title.length}/255
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="content" className="label">
                <span className="label-text font-medium">
                  Konten postingan
                </span>
              </label>

              <textarea
                id="content"
                className="textarea textarea-bordered min-h-48 w-full"
                placeholder="Tuliskan isi postingan..."
                value={content}
                onChange={(event) => setContent(event.target.value)}
                required
                disabled={isSubmitting}
              />

              {fieldErrors.content?.map((error) => (
                <p key={error} className="mt-1 text-xs text-error">
                  {error}
                </p>
              ))}
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-base-300 pt-5 sm:flex-row">
              <Link
                href="/"
                className={`btn btn-ghost ${isSubmitting ? "pointer-events-none opacity-50" : ""}`}
                aria-disabled={isSubmitting}
              >
                Batal
              </Link>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={
                  isSubmitting ||
                  title.trim().length === 0 ||
                  content.trim().length === 0
                }
              >
                {isSubmitting ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan postingan"
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

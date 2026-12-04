
"use client";

import {
  Suspense,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { ApiRequestError } from "@/lib/api";
import { getPost, updatePost } from "@/lib/posts";
import { useAuth } from "@/providers/AuthProvider";
import type { Post } from "@/types/post";

function EditPostContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const postId = Number(params.id);
  const isValidPostId = Number.isInteger(postId) && postId > 0;

  const { user, isAuthenticated, isLoading } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [isLoadingPost, setIsLoadingPost] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[]>
  >({});

  // Mengambil detail postingan dan memeriksa kepemilikannya.
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    // Jangan melakukan request jika ID tidak valid.
    // Pesan kesalahan ditampilkan langsung melalui conditional rendering.
    if (!isValidPostId) return;

    const authenticatedUser = user;
    let cancelled = false;

    async function loadPost() {
      setIsLoadingPost(true);
      setErrorMessage("");

      try {
        const response = await getPost(postId);

        if (cancelled) return;

        const currentPost = response.data;

        setPost(currentPost);

        // Hanya pemilik Post yang boleh mengakses form edit.
        if (currentPost.user_id !== authenticatedUser.id) {
          setErrorMessage(
            "Kamu tidak memiliki izin untuk mengubah postingan ini."
          );
          return;
        }

        setTitle(currentPost.title);
        setContent(currentPost.content);
      } catch (error) {
        if (cancelled) return;

        if (error instanceof ApiRequestError && error.status === 404) {
          setErrorMessage(
            "Postingan yang ingin kamu edit tidak ditemukan."
          );
        } else {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal mengambil detail postingan."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPost(false);
        }
      }
    }

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [
    postId,
    isValidPostId,
    isAuthenticated,
    isLoading,
    user,
    router,
  ]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await updatePost(postId, {
        title: title.trim(),
        content: content.trim(),
      });

      router.push("/");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setErrorMessage(error.message);
        setFieldErrors(error.errors ?? {});
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal memperbarui postingan."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center gap-3 bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm text-base-content/60">
          Memeriksa autentikasi...
        </p>
      </main>
    );
  }

  if (!isValidPostId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200 px-5 py-10">
        <section className="w-full max-w-lg rounded-xl border border-base-300 bg-base-100 p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold">
            ID postingan tidak valid
          </h1>

          <p className="mt-3 text-sm leading-6 text-base-content/60">
            Alamat postingan yang kamu buka tidak valid.
          </p>

          <Link href="/" className="btn btn-primary mt-6">
            Kembali ke dashboard
          </Link>
        </section>
      </main>
    );
  }

  if (isLoadingPost) {
    return (
      <main className="flex min-h-screen items-center justify-center gap-3 bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm text-base-content/60">
          Memuat detail postingan...
        </p>
      </main>
    );
  }

  if (errorMessage || !post || post.user_id !== user?.id) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200 px-5 py-10">
        <section className="w-full max-w-lg rounded-xl border border-base-300 bg-base-100 p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold">
            Tidak dapat mengedit postingan
          </h1>

          <p className="mt-3 text-sm leading-6 text-error">
            {errorMessage || "Postingan tidak tersedia."}
          </p>

          <Link href="/" className="btn btn-primary mt-6">
            Kembali ke dashboard
          </Link>
        </section>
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
              Edit postingan
            </li>
          </ul>
        </div>

        <section className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold">
              Edit postingan
            </h1>

            <p className="mt-2 text-sm text-base-content/60">
              Perbarui judul atau konten postingan kamu.
            </p>

            <p className="mt-2 text-xs text-base-content/50">
              ID Post: #{post.id}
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
                className={`btn btn-ghost ${
                  isSubmitting ? "pointer-events-none opacity-50" : ""
                }`}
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
                  "Simpan perubahan"
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

// Suspense diperlukan karena useParams membaca ID URL dinamis.
export default function EditPostPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center gap-3 bg-base-200">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-sm text-base-content/60">
            Membuka halaman Edit Post...
          </p>
        </main>
      }
    >
      <EditPostContent />
    </Suspense>
  );
}

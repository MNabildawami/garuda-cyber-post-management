
"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { ApiRequestError } from "@/lib/api";
import { getPost } from "@/lib/posts";
import { useAuth } from "@/providers/AuthProvider";
import type { Post } from "@/types/post";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function PostDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const postId = Number(params.id);
  const isValidPostId = Number.isInteger(postId) && postId > 0;

  const { user, isAuthenticated, isLoading } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [isLoadingPost, setIsLoadingPost] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Mengambil detail Post ketika pengguna sudah login dan ID valid.
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    // Validasi ID ditangani saat render, bukan dengan setState di effect.
    if (!isValidPostId) return;

    let cancelled = false;

    async function loadPost() {
      setIsLoadingPost(true);
      setErrorMessage("");

      try {
        const response = await getPost(postId);

        if (cancelled) return;

        setPost(response.data);
      } catch (error) {
        if (cancelled) return;

        if (
          error instanceof ApiRequestError &&
          error.status === 404
        ) {
          setErrorMessage(
            "Postingan yang kamu cari tidak ditemukan atau mungkin sudah dihapus."
          );
        } else if (
          error instanceof ApiRequestError &&
          error.status === 401
        ) {
          setErrorMessage(
            "Sesi login tidak valid. Silakan login kembali."
          );
        } else {
          setErrorMessage(
            "Terjadi kesalahan saat mengambil detail postingan. Silakan coba kembali."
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

  if (errorMessage || !post) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200 px-5 py-10">
        <section className="w-full max-w-lg rounded-xl border border-base-300 bg-base-100 p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold">
            Postingan tidak ditemukan
          </h1>

          <p className="mt-3 text-sm leading-6 text-base-content/60">
            {errorMessage || "Data postingan tidak tersedia."}
          </p>

          <Link href="/" className="btn btn-primary mt-6">
            Kembali ke dashboard
          </Link>
        </section>
      </main>
    );
  }

  const isOwner = user?.id === post.user_id;

  return (
    <main className="min-h-screen bg-base-200 text-base-content">
      <header className="border-b border-base-300 bg-base-100">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-3">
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

          <span className="badge badge-success badge-outline">
            Akun aktif
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10">
        <div className="breadcrumbs mb-5 text-sm text-base-content/50">
          <ul>
            <li>
              <Link href="/">Dashboard</Link>
            </li>

            <li>
              <Link href="/">Postingan</Link>
            </li>

            <li className="font-medium text-base-content">
              Detail Post
            </li>
          </ul>
        </div>

        <article className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
          <div className="border-b border-base-300 px-6 py-6 sm:px-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <span className="badge badge-ghost">
                Post #{post.id}
              </span>

              {isOwner && (
                <Link
                  href={`/posts/${post.id}/edit`}
                  className="btn btn-outline btn-sm"
                >
                  Edit postingan
                </Link>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {post.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-base-content/60">
              <div>
                <p className="text-xs text-base-content/40">
                  Penulis
                </p>

                <p className="mt-1 font-medium text-base-content">
                  {post.user?.name ?? "Tidak diketahui"}
                </p>
              </div>

              <div>
                <p className="text-xs text-base-content/40">
                  Dibuat
                </p>

                <time
                  className="mt-1 block"
                  dateTime={post.created_at}
                >
                  {formatDate(post.created_at)}
                </time>
              </div>
            </div>
          </div>

          <div className="px-6 py-8 sm:px-8 sm:py-10">
            <h2 className="mb-5 text-sm font-semibold text-base-content/60">
              Isi postingan
            </h2>

            <p className="whitespace-pre-wrap break-words text-sm leading-8 text-base-content/80">
              {post.content}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-base-300 bg-base-200/50 px-6 py-4 sm:flex-row sm:items-center sm:px-8">
            <div className="text-xs text-base-content/50">
              Terakhir diperbarui:
              <time className="ml-1" dateTime={post.updated_at}>
                {formatDate(post.updated_at)}
              </time>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => router.push("/")}
            >
              Kembali ke dashboard
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}

export default function PostDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center gap-3 bg-base-200">
          <span className="loading loading-spinner loading-lg text-primary" />

          <p className="text-sm text-base-content/60">
            Membuka detail postingan...
          </p>
        </main>
      }
    >
      <PostDetailContent />
    </Suspense>
  );
}

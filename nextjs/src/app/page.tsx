
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { deletePost, getPosts } from "@/lib/posts";
import { useAuth } from "@/providers/AuthProvider";
import type { Post, PostListResponse } from "@/types/post";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function Home() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] =
    useState<PostListResponse["meta"] | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState<5 | 10>(10);

  const [isPostsLoading, setIsPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [deletingPostId, setDeletingPostId] = useState<number | null>(null);
  const [postActionError, setPostActionError] = useState("");

  // Mengambil daftar Post ketika pengguna sudah terautentikasi.
  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    async function loadPosts() {
      setIsPostsLoading(true);
      setPostsError("");

      try {
        const response = await getPosts(currentPage, perPage);

        if (cancelled) return;

        setPosts(response.data);
        setPagination(response.meta);
      } catch (error) {
        if (cancelled) return;

        setPostsError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil daftar postingan."
        );
      } finally {
        if (!cancelled) {
          setIsPostsLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentPage, perPage, reloadKey]);

  // Logout pengguna dan bersihkan data dashboard setelah berhasil.
  async function handleLogout() {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      await logout();

      // Pembersihan state dilakukan setelah aksi Logout berhasil.
      setPosts([]);
      setPagination(null);
      setCurrentPage(1);
      setPostsError("");
      setPostActionError("");
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Logout gagal. Silakan coba kembali."
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  // Menghapus postingan setelah konfirmasi.
  async function handleDeletePost(post: Post) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus postingan "${post.title}"?`
    );

    if (!confirmed) return;

    setPostActionError("");
    setDeletingPostId(post.id);

    try {
      await deletePost(post.id);

      if (posts.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (error) {
      setPostActionError(
        error instanceof Error
          ? error.message
          : "Gagal menghapus postingan."
      );
    } finally {
      setDeletingPostId(null);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="ml-3 text-sm text-base-content/60">
          Memeriksa sesi login...
        </p>
      </main>
    );
  }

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

          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-base-content/50">
                  {user.email}
                </p>
              </div>

              <span className="badge badge-success badge-outline">
                Akun aktif
              </span>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Keluar..." : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="badge badge-ghost border-base-300">
                Mode tamu
              </span>

              <Link href="/login" className="btn btn-primary btn-sm">
                Login
              </Link>

              <Link href="/register" className="btn btn-ghost btn-sm">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="breadcrumbs mb-5 text-sm text-base-content/50">
          <ul>
            <li>Dashboard</li>
            <li className="font-medium text-base-content">
              Postingan
            </li>
          </ul>
        </div>

        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Postingan
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-base-content/60">
              {isAuthenticated && user
                ? `Selamat datang, ${user.name}. Kelola postingan melalui aplikasi.`
                : "Masuk ke akun untuk menggunakan fitur pengelolaan postingan."}
            </p>
          </div>

          <Link href="/posts/create" className="btn btn-primary">
            <span className="text-lg">+</span>
            Buat postingan
          </Link>
        </section>

        {logoutError && (
          <div role="alert" className="alert alert-error mb-5">
            {logoutError}
          </div>
        )}

        {postActionError && (
          <div role="alert" className="alert alert-error mb-5">
            {postActionError}
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-base-300 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold">Semua postingan</h2>
              <p className="mt-1 text-xs text-base-content/50">
                Daftar konten yang tersedia
              </p>
            </div>

            <span className="badge badge-ghost">
              {isAuthenticated
                ? pagination
                  ? `${pagination.total} postingan`
                  : "Memuat data"
                : "Belum login"}
            </span>
          </div>

          <div className="space-y-4 p-5">
            {!isAuthenticated ? (
              <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                <h3 className="font-semibold">
                  Silakan login terlebih dahulu
                </h3>

                <p className="mt-2 text-sm text-base-content/60">
                  Login diperlukan untuk melihat daftar postingan.
                </p>
              </div>
            ) : isPostsLoading ? (
              <div className="flex min-h-[250px] items-center justify-center gap-3">
                <span className="loading loading-spinner loading-md text-primary" />
                <span className="text-sm text-base-content/60">
                  Mengambil data postingan...
                </span>
              </div>
            ) : postsError ? (
              <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                <div role="alert" className="alert alert-error max-w-lg">
                  {postsError}
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-sm mt-4"
                  onClick={() => setReloadKey((value) => value + 1)}
                >
                  Coba lagi
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                <h3 className="font-semibold">
                  Belum ada postingan
                </h3>

                <p className="mt-2 text-sm text-base-content/60">
                  Belum ada data Post yang tersedia.
                </p>
              </div>
            ) : (
              posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-lg border border-base-300 p-5 transition-colors hover:bg-base-200/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">
                      {post.title}
                    </h3>

                    <span className="badge badge-ghost">
                      #{post.id}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-base-content/75">
                    {post.content}
                  </p>

                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-base-300 pt-3 sm:flex-row sm:items-center">
                    <div className="flex flex-col gap-1 text-xs text-base-content/50">
                      <span>
                        Penulis: {post.user?.name ?? "Tidak diketahui"}
                      </span>

                      <time dateTime={post.created_at}>
                        {formatDate(post.created_at)}
                      </time>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/posts/${post.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        Detail
                      </Link>

                      {user && post.user_id === user.id && (
                        <>
                          <Link
                            href={`/posts/${post.id}/edit`}
                            className="btn btn-outline btn-sm"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            className="btn btn-error btn-outline btn-sm"
                            onClick={() => handleDeletePost(post)}
                            disabled={deletingPostId !== null}
                          >
                            {deletingPostId === post.id
                              ? "Menghapus..."
                              : "Hapus"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          {isAuthenticated && pagination && pagination.total > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-base-300 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3 text-sm text-base-content/60">
                <span>
                  Menampilkan {pagination.from}–{pagination.to} dari{" "}
                  {pagination.total} postingan
                </span>

                <select
                  className="select select-bordered select-sm w-24"
                  value={perPage}
                  disabled={isPostsLoading || deletingPostId !== null}
                  onChange={(event) => {
                    setPerPage(event.target.value === "5" ? 5 : 10);
                    setCurrentPage(1);
                  }}
                  aria-label="Jumlah postingan per halaman"
                >
                  <option value="5">5 / halaman</option>
                  <option value="10">10 / halaman</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={
                    currentPage <= 1 ||
                    isPostsLoading ||
                    deletingPostId !== null
                  }
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Sebelumnya
                </button>

                <span className="text-sm tabular-nums">
                  {pagination.current_page} / {pagination.last_page}
                </span>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={
                    currentPage >= pagination.last_page ||
                    isPostsLoading ||
                    deletingPostId !== null
                  }
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="mt-5 flex flex-col justify-between gap-2 text-xs text-base-content/45 sm:flex-row">
          <p>Garuda Cyber - Post Management System</p>
          <p>Laravel REST API - Next.js - TypeScript</p>
        </div>
      </div>
    </main>
  );
}

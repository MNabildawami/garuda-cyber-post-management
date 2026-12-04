
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ApiRequestError,
  apiRequest,
  clearAuthToken,
  getAuthToken,
  saveAuthToken,
} from "@/lib/api";

import type {
  AuthUser,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
} from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  register: (payload: RegisterPayload) => Promise<RegisterResponse>;
  login: (payload: LoginPayload) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Memeriksa token dan mengambil informasi user.
  const refreshUser = useCallback(async (): Promise<void> => {
    const token = getAuthToken();

    if (!token) {
      setUser(null);
      setAuthError(null);
      setIsLoading(false);
      return;
    }

    try {
      const currentUser = await apiRequest<AuthUser>(
        "/user",
        {
          method: "GET",
        },
        true
      );

      setUser(currentUser);
      setAuthError(null);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        clearAuthToken();
        setUser(null);
      } else {
        setAuthError(
          error instanceof Error
            ? error.message
            : "Gagal memverifikasi sesi login."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Pemeriksaan sesi dijadwalkan setelah effect selesai berjalan.
  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        return refreshUser();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [refreshUser]);

  // Registrasi pengguna baru.
  const register = useCallback(
    async (payload: RegisterPayload): Promise<RegisterResponse> => {
      return apiRequest<RegisterResponse>("/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    []
  );

  // Login dan penyimpanan token.
  const login = useCallback(
    async (payload: LoginPayload): Promise<LoginResponse> => {
      const response = await apiRequest<LoginResponse>("/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      saveAuthToken(response.data.token);
      setUser(response.data.user);
      setAuthError(null);

      return response;
    },
    []
  );

  // Logout: hapus state lokal hanya setelah server berhasil.
  const logout = useCallback(async (): Promise<void> => {
    await apiRequest<{ message: string }>(
      "/logout",
      {
        method: "POST",
      },
      true
    );

    clearAuthToken();
    setUser(null);
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      authError,
      register,
      login,
      logout,
      refreshUser,
    }),
    [
      user,
      isLoading,
      authError,
      register,
      login,
      logout,
      refreshUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook untuk menggunakan Auth Provider dari Client Component.
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth harus digunakan di dalam AuthProvider."
    );
  }

  return context;
}

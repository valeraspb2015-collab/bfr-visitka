import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { http } from "../api/client";

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  provider: "password" | "yandex" | "vk";
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, mode: "login" | "register") => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    http
      .get<User>("/auth/me")
      .then((r) => setUser(r.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string, mode: "login" | "register") => {
    const { data } = await http.post<User>(`/auth/${mode}`, { email, password });
    setUser(data);
  }, []);

  const logout = useCallback(async () => {
    await http.post("/auth/logout");
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { API } from "../lib/api";
import { getAuthToken, setAuthToken, removeAuthToken } from "../lib/authHelpers";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: any;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      API.get("/auth/me")
        .then((res) => setUser(res.data.user))
        .catch(() => {
          setAuthToken(null);
          delete API.defaults.headers.common["Authorization"];
        });
    }
  }, []);

  const login = async (email: string, password: string) => {
    const res = await API.post("/auth/login", { email, password });
    setAuthToken(res.data.token);
    API.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;
    setUser(res.data.user);
    // redirect handled by caller
  };

  const signup = async (name: string, email: string, password: string) => {
    const res = await API.post("/auth/signup", { name, email, password });
    setAuthToken(res.data.token);
    API.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;
    setUser(res.data.user);
  };

  const logout = () => {
    removeAuthToken();
    delete API.defaults.headers.common["Authorization"];
    setUser(null);
    router.push("/login");
  };

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

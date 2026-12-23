"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { dict, type Lang } from "@/lib/i18n";
import type { SessionPayload } from "@/lib/auth";

interface AppContextValue {
  user: SessionPayload | null;
  loading: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (typeof dict)["en"] | (typeof dict)["bn"];
  activeSchoolId: string;
  setActiveSchoolId: (id: string) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  apiFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Lang>("en");
  const [activeSchoolId, setActiveSchoolId] = useState<string>("");

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
      if (data.user?.schoolId && !activeSchoolId) {
        setActiveSchoolId(data.user.schoolId);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [activeSchoolId]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setUser(null);
    setActiveSchoolId("");
    window.location.href = "/login";
  };

  const apiFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers || {});
      if (activeSchoolId) {
        headers.set("x-school-id", activeSchoolId);
      }
      return fetch(url, { ...init, headers });
    },
    [activeSchoolId]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        lang,
        setLang,
        t: dict[lang],
        activeSchoolId,
        setActiveSchoolId,
        refreshUser,
        logout,
        apiFetch,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

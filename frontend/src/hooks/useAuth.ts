"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  apiFetch,
  clearAuthSession,
  getHomeRouteForRole,
  getStoredUser,
  getToken,
  setAuthSession,
} from "@/lib/api";
import type { UserProfile, UserRole } from "@/types";

interface UseAuthOptions {
  requiredRoles?: UserRole[];
  redirectIfUnauthenticated?: boolean;
}

export function useAuth(options: UseAuthOptions = {}) {
  const { requiredRoles, redirectIfUnauthenticated = true } = options;
  const rolesKey = requiredRoles ? requiredRoles.join(",") : "";
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      if (redirectIfUnauthenticated) {
        router.replace("/login");
      }
      return null;
    }

    try {
      const me = await apiFetch<UserProfile>("/api/auth/me");
      setAuthSession(token, me);
      setUser(me);
      if (rolesKey) {
        const allowed = rolesKey.split(",") as UserRole[];
        if (!allowed.includes(me.role)) {
          router.replace(getHomeRouteForRole(me.role));
        }
      }
      return me;
    } catch {
      clearAuthSession();
      setUser(null);
      if (redirectIfUnauthenticated) {
        router.replace("/login");
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [redirectIfUnauthenticated, rolesKey, router]);

  useEffect(() => {
    const cached = getStoredUser();
    if (cached) setUser(cached);
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    router.replace("/login");
  }, [router]);

  return { user, loading, refreshUser, logout };
}

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  role: "super_admin" | "org_admin" | "lecturer" | "hr_recruiter" | "student";
  student_code?: string | null;
  organization_id?: number | null;
  organization_name?: string | null;
  organization_plan?: string | null;
  org_verified_quota_total: number;
  org_verified_quota_used: number;
  credits_vnd: number;
  mock_quota_remaining: number;
  verified_quota_remaining: number;
  is_pro: boolean;
  is_active: boolean;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("vivaverify_token");
}

export function setAuthSession(token: string, user: UserProfile) {
  localStorage.setItem("vivaverify_token", token);
  localStorage.setItem("vivaverify_user", JSON.stringify(user));
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("vivaverify_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("vivaverify_token");
  localStorage.removeItem("vivaverify_user");
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `Lỗi máy chủ (${res.status})`;
    try {
      const err = await res.json();
      msg = err.detail || msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  return res.json();
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + " ₫";
}

export function getHomeRouteForRole(role?: string): string {
  switch (role) {
    case "super_admin":
      return "/admin";
    case "lecturer":
    case "hr_recruiter":
    case "org_admin":
      return "/lecturer";
    default:
      return "/student";
  }
}

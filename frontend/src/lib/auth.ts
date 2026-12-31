import type { UserProfile, UserRole } from "@/types";

const TOKEN_KEY = "vivaverify_token";
const USER_KEY = "vivaverify_user";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthSession(token: string, user: UserProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getHomeRouteForRole(role?: UserRole | string): string {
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

export function getRoleLabel(role?: UserRole | string): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "org_admin":
      return "Quản trị tổ chức";
    case "lecturer":
      return "Giảng viên";
    case "hr_recruiter":
      return "Tuyển dụng HR";
    default:
      return "Sinh viên";
  }
}

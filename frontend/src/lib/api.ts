import { clearAuthSession, getToken } from "./auth";

export {
  getToken,
  setAuthSession,
  getStoredUser,
  clearAuthSession,
  getHomeRouteForRole,
  getRoleLabel,
} from "./auth";
export { formatVnd, formatDateVi, formatScore } from "./format";
export type { UserProfile } from "@/types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- kept for untouched legacy pages until Iteration 5 replaces them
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

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      "Không thể kết nối tới máy chủ VivaVerify AI. Hãy kiểm tra Backend đang chạy."
    );
  }

  if (!res.ok) {
    let msg = `Lỗi máy chủ (${res.status})`;
    try {
      const err = (await res.json()) as { detail?: string };
      if (err?.detail) msg = err.detail;
    } catch {
      // keep default message
    }

    // Auto-clear expired/invalid session on 401 outside login flow
    if (res.status === 401 && typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      if (currentPath !== "/login" && !currentPath.startsWith("/proof/")) {
        clearAuthSession();
      }
    }

    throw new ApiError(res.status, msg);
  }

  return (await res.json()) as T;
}

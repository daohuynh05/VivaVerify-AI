"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Building2, GraduationCap, ShieldCheck, User } from "lucide-react";
import { Alert, Button, Card } from "@/components/ui";
import { apiFetch, ApiError, getHomeRouteForRole, setAuthSession } from "@/lib/api";
import type { AuthResponse } from "@/types";

type AuthMode = "login" | "register";
type SignupRole = "student" | "lecturer" | "hr_recruiter";

const DEMO_ACCOUNTS = [
  { label: "Sinh viên PTIT", email: "sinhvien@ptit.edu.vn", pass: "sv123456" },
  { label: "Giảng viên PTIT", email: "giangvien@ptit.edu.vn", pass: "gv123456" },
  { label: "HR Tech", email: "hr@fsoft.com.vn", pass: "hr123456" },
  { label: "Super Admin", email: "admin@vivaverify.vn", pass: "admin123" },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode: AuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const paramRole = searchParams.get("role");
  const initialRole: SignupRole =
    paramRole === "lecturer" || paramRole === "hr_recruiter" ? paramRole : "student";

  const [mode, setMode] = React.useState<AuthMode>(initialMode);
  const [role, setRole] = React.useState<SignupRole>(initialRole);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [studentCode, setStudentCode] = React.useState("");
  const [organizationName, setOrganizationName] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const submitAuth = async (targetEmail: string, targetPass: string) => {
    setError("");
    if (!targetEmail.trim() || !targetPass) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }
    if (mode === "register" && targetPass.length < 6) {
      setError("Mật khẩu cần tối thiểu 6 ký tự.");
      return;
    }
    if (mode === "register" && fullName.trim().length < 2) {
      setError("Vui lòng nhập họ và tên hợp lệ.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { email: targetEmail.trim(), password: targetPass }
          : {
              email: targetEmail.trim(),
              password: targetPass,
              full_name: fullName.trim(),
              role,
              student_code: role === "student" ? studentCode.trim() || null : null,
              organization_name:
                role !== "student" ? organizationName.trim() || null : null,
            };

      const data = await apiFetch<AuthResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setAuthSession(data.access_token, data.user);
      router.push(getHomeRouteForRole(data.user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError("Không thể hoàn tất xác thực. Vui lòng thử lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoPass: string) => {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      setAuthSession(data.access_token, data.user);
      router.push(getHomeRouteForRole(data.user.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Đăng nhập tài khoản mẫu thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-surface">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Về trang chủ
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 font-semibold text-ink-primary">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            VivaVerify AI
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        <div className="order-2 lg:order-1 lg:col-span-5 space-y-5">
          <Card>
            <h1 className="text-xl font-bold text-ink-primary">
              Bắt đầu xác thực năng lực thật
            </h1>
            <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
              <li className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <strong className="text-ink-primary">Sinh viên:</strong> Nhận 5 lượt luyện Mock + 2 lượt Verified Viva miễn phí ngay khi đăng ký.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <strong className="text-ink-primary">Giảng viên & HR:</strong> Tự khởi tạo tổ chức độc lập kèm 20 lượt Verified dùng thử, cách ly dữ liệu theo tổ chức.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" aria-hidden="true" />
                <span>
                  <strong className="text-ink-primary">Tuân thủ NĐ 13:</strong> Ghi nhận đồng thuận minh bạch và bảo vệ dữ liệu bài nộp.
                </span>
              </li>
            </ul>
          </Card>

          <Card padding="sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Môi trường thử nghiệm — Đăng nhập nhanh 4 vai trò
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleQuickDemo(acc.email, acc.pass)}
                  className="min-h-[42px] rounded-lg border border-slate-200 bg-canvas px-3 py-2 text-left text-xs font-medium text-ink-primary hover:border-brand hover:bg-blue-50/50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="block font-semibold">{acc.label}</span>
                  <span className="block truncate font-mono text-[11px] text-ink-muted">
                    {acc.email}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-7">
          <Card padding="lg">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-subtle p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "login"
                    ? "bg-surface text-ink-primary shadow-sm"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                  mode === "register"
                    ? "bg-surface text-ink-primary shadow-sm"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Tạo tài khoản
              </button>
            </div>

            {error && (
              <Alert tone="error" className="mt-5">
                {error}
              </Alert>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitAuth(email, password);
              }}
              className="mt-5 space-y-4"
            >
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-ink-primary">
                      Vai trò sử dụng
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "student", label: "Sinh viên" },
                          { id: "lecturer", label: "Giảng viên" },
                          { id: "hr_recruiter", label: "Tuyển dụng HR" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRole(opt.id)}
                          className={`min-h-[42px] rounded-lg border px-2 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                            role === opt.id
                              ? "border-brand bg-blue-50 text-brand"
                              : "border-slate-300 bg-surface text-ink-secondary hover:bg-subtle"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-ink-primary">
                      Họ và tên
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn An"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 text-sm text-ink-primary focus:border-brand focus:outline-none"
                    />
                  </div>

                  {role === "student" ? (
                    <div>
                      <label htmlFor="studentCode" className="block text-sm font-medium text-ink-primary">
                        Mã sinh viên / Ứng viên <span className="text-ink-muted">(không bắt buộc)</span>
                      </label>
                      <input
                        id="studentCode"
                        type="text"
                        value={studentCode}
                        onChange={(e) => setStudentCode(e.target.value)}
                        placeholder="B22DCCN001"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 font-mono text-sm text-ink-primary focus:border-brand focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="orgName" className="block text-sm font-medium text-ink-primary">
                        Tên Trường đại học / Doanh nghiệp
                      </label>
                      <input
                        id="orgName"
                        type="text"
                        required
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder={
                          role === "lecturer"
                            ? "Khoa CNTT — Học viện Công nghệ..."
                            : "Công ty Công nghệ ABC..."
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 text-sm text-ink-primary focus:border-brand focus:outline-none"
                      />
                      <p className="mt-1 text-xs text-verified">
                        Tự động khởi tạo không gian tổ chức riêng kèm 20 lượt Verified miễn phí.
                      </p>
                    </div>
                  )}
                </>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-ink-primary">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ten@truong.edu.vn"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 text-sm text-ink-primary focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-ink-primary">
                  Mật khẩu
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={mode === "register" ? 6 : 1}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? "Tối thiểu 6 ký tự" : "Nhập mật khẩu"}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 text-sm text-ink-primary focus:border-brand focus:outline-none"
                />
              </div>

              <Button type="submit" loading={loading} size="lg" className="w-full">
                {mode === "login" ? "Đăng nhập vào hệ thống" : "Tạo tài khoản và bắt đầu"}
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <LoginContent />
    </React.Suspense>
  );
}

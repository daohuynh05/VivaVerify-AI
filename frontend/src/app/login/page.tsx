"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import {
  Alert,
  Badge,
  Button,
  Card,
  RadixTabs,
  RadixTabsContent,
  RadixTabsList,
  RadixTabsTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { HeroArt } from "@/components/ui/Art";
import {
  apiFetch,
  ApiError,
  getHomeRouteForRole,
  setAuthSession,
} from "@/lib/api";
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
    paramRole === "lecturer" || paramRole === "hr_recruiter"
      ? paramRole
      : "student";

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
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { email: targetEmail.trim(), password: targetPass }
          : {
              email: targetEmail.trim(),
              password: targetPass,
              full_name: fullName.trim(),
              role,
              student_code:
                role === "student" ? studentCode.trim() || null : null,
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
      setError(
        err instanceof ApiError
          ? err.detail
          : "Đăng nhập tài khoản mẫu thất bại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />

      <main className="mx-auto grid max-w-[1170px] gap-6 px-4 py-8 sm:px-6 md:grid-cols-2 md:py-14">
        {/* Left Sage Illustrated Panel matching login.png 1:1 */}
        <section className="order-2 flex flex-col justify-between rounded-[28px] border border-[#d5dccd] bg-[#e5ebde] p-6 sm:p-8 md:order-1">
          <div>
            <Badge tone="mint">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Vấn đáp có căn cứ
            </Badge>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.06em] text-ink sm:text-4xl">
              Năng lực hiện rõ
              <br />
              qua cách bạn lập luận.
            </h1>
          </div>

          <div className="my-4 hidden sm:block">
            <HeroArt />
          </div>

          <div className="mt-4 border-t border-[#cfd8c6] pt-4">
            <p className="text-xs font-semibold text-moss">
              Môi trường thử nghiệm · Đăng nhập nhanh 4 vai trò
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => void handleQuickDemo(acc.email, acc.pass)}
                  className="flex min-h-[44px] flex-col justify-center rounded-xl border border-[#cdd7c4] bg-paper/90 px-3 py-2 text-left text-xs text-ink transition-colors hover:border-moss hover:bg-paper cursor-pointer disabled:opacity-50"
                >
                  <span className="font-semibold text-ink">{acc.label}</span>
                  <span className="truncate font-mono text-[11px] text-ink-muted">
                    {acc.email}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Alabaster Auth Card matching login.png 1:1 */}
        <Card variant="default" padding="lg" className="order-1 md:order-2">
          <RadixTabs
            value={mode}
            onValueChange={(next) => {
              setMode(next as AuthMode);
              setError("");
            }}
          >
            <RadixTabsList variant="pills" aria-label="Chọn đăng nhập hoặc đăng ký">
              <RadixTabsTrigger value="login" variant="pills">
                Đăng nhập
              </RadixTabsTrigger>
              <RadixTabsTrigger value="register" variant="pills">
                Đăng ký
              </RadixTabsTrigger>
            </RadixTabsList>

            <RadixTabsContent value={mode} className="mt-6">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {mode === "login" ? "Chào mừng trở lại" : "Tạo tài khoản"}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {mode === "login"
                  ? "Đăng nhập để tiếp tục phiên vấn đáp hoặc duyệt chứng thư."
                  : "Chọn vai trò phù hợp với cách bạn sử dụng VivaVerify AI."}
              </p>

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
                className="mt-6 space-y-4"
              >
                {mode === "register" && (
                  <>
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-sm font-semibold text-ink"
                      >
                        Họ và tên
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nhập họ và tên"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
                      />
                    </div>

                    <div>
                      <span
                        id="signup-role-label"
                        className="block text-sm font-semibold text-ink"
                      >
                        Vai trò
                      </span>
                      <div className="mt-1.5">
                        <Select
                          value={role}
                          onValueChange={(v) => setRole(v as SignupRole)}
                        >
                          <SelectTrigger aria-labelledby="signup-role-label">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">Sinh viên</SelectItem>
                            <SelectItem value="lecturer">Giảng viên</SelectItem>
                            <SelectItem value="hr_recruiter">
                              Tuyển dụng kỹ thuật (HR)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {role === "student" ? (
                      <div>
                        <label
                          htmlFor="studentCode"
                          className="block text-sm font-semibold text-ink"
                        >
                          Mã sinh viên / Ứng viên{" "}
                          <span className="font-normal text-ink-muted">
                            (không bắt buộc)
                          </span>
                        </label>
                        <input
                          id="studentCode"
                          type="text"
                          value={studentCode}
                          onChange={(e) => setStudentCode(e.target.value)}
                          placeholder="Ví dụ: B22DCCN001"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted focus:border-moss focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div>
                        <label
                          htmlFor="orgName"
                          className="block text-sm font-semibold text-ink"
                        >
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
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
                        />
                        <p className="mt-1.5 text-xs font-medium text-moss">
                          Tự động khởi tạo không gian tổ chức riêng kèm 20 lượt Verified miễn phí.
                        </p>
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-ink"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập địa chỉ email"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-semibold text-ink"
                  >
                    Mật khẩu
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={mode === "register" ? 6 : 1}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "register" ? "Tối thiểu 6 ký tự" : "Nhập mật khẩu"
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  loading={loading}
                  size="lg"
                  className="w-full"
                >
                  {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
                  {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </form>
            </RadixTabsContent>
          </RadixTabs>

          <Link
            href="/"
            className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-moss hover:underline"
          >
            Về trang chủ &amp; tra cứu chứng thư
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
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

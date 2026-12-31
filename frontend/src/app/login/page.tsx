"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  apiFetch,
  getHomeRouteForRole,
  setAuthSession,
  UserProfile,
} from "@/lib/api";
import { ShieldCheck, KeyRound, UserPlus, Sparkles } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin (Giám sát & Doanh thu)",
    email: "admin@vivaverify.vn",
    pass: "admin123",
    badge: "ADMIN",
    color: "border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100",
  },
  {
    label: "Giảng viên PTIT (Proof Card & Heatmap)",
    email: "giangvien@ptit.edu.vn",
    pass: "gv123456",
    badge: "LECTURER",
    color: "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100",
  },
  {
    label: "Tech Recruiter HR (Sàng lọc Ứng viên)",
    email: "hr@fsoft.com.vn",
    pass: "hr123456",
    badge: "HR TECH",
    color: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
  },
  {
    label: "Sinh viên PTIT (Nộp PDF & Thi Viva 5p)",
    email: "sinhvien@ptit.edu.vn",
    pass: "sv123456",
    badge: "STUDENT",
    color: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("sinhvien@ptit.edu.vn");
  const [password, setPassword] = useState("sv123456");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("student");
  const [studentCode, setStudentCode] = useState("");
  const [orgName, setOrgName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const doLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ access_token: string; user: UserProfile }>(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        }
      );
      setAuthSession(res.access_token, res.user);
      router.push(getHomeRouteForRole(res.user.role));
    } catch (err: any) {
      setError(err.message || "Đăng nhập thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      await doLogin(email, password);
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ access_token: string; user: UserProfile }>(
        "/api/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
            role,
            student_code: studentCode || null,
            organization_name: orgName || null,
          }),
        }
      );
      setAuthSession(res.access_token, res.user);
      router.push(getHomeRouteForRole(res.user.role));
    } catch (err: any) {
      setError(err.message || "Đăng ký thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Form Card */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-vnpt-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">
                  {mode === "login"
                    ? "Đăng nhập Hệ thống VivaVerify AI"
                    : "Tạo tài khoản mới (Miễn phí 5 Mock + 2 Verified)"}
                </h1>
                <p className="text-xs text-slate-500">
                  Phân quyền RBAC đa tổ chức: Sinh viên • Giảng viên • HR • Super Admin
                </p>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-vnpt-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <KeyRound className="h-4 w-4" /> Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-white text-vnpt-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <UserPlus className="h-4 w-4" /> Đăng ký mới
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn An"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Vai trò sử dụng
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none bg-white"
                      >
                        <option value="student">Sinh viên / Ứng viên</option>
                        <option value="lecturer">Giảng viên / Khoa</option>
                        <option value="hr_recruiter">Doanh nghiệp HR Tech</option>
                      </select>
                    </div>
                    {role === "student" ? (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mã sinh viên (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={studentCode}
                          onChange={(e) => setStudentCode(e.target.value)}
                          placeholder="B22DCCN001"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tên Trường / Doanh nghiệp
                        </label>
                        <input
                          type="text"
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                          placeholder="ĐH Bách Khoa / Công ty ABC"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vnpt-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-vnpt-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-vnpt-700 disabled:opacity-60 transition"
              >
                {loading
                  ? "Đang xử lý..."
                  : mode === "login"
                  ? "Đăng nhập vào Cổng làm việc"
                  : "Đăng ký & Nhận Quota Dùng thử"}
              </button>
            </form>
          </div>

          {/* 1-Click Demo Role Switcher */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-vnpt-700">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-base font-bold">
                Đăng nhập nhanh theo Vai trò (Demo)
              </h2>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Nhấn 1 chạm để trải nghiệm đầy đủ cả 4 vai trò trong hệ sinh thái
              SaaS VivaVerify AI với dữ liệu thực tế đã được khởi tạo sẵn:
            </p>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => doLogin(acc.email, acc.pass)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${acc.color}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{acc.label}</span>
                    <span className="rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-extrabold">
                      {acc.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs opacity-80">
                    {acc.email} • mật khẩu: <code>{acc.pass}</code>
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

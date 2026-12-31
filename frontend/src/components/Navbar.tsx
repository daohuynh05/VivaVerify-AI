"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  GraduationCap,
  LayoutDashboard,
  CreditCard,
  LogOut,
  Award,
  UserCircle2,
} from "lucide-react";
import { clearAuthSession, getStoredUser, UserProfile } from "@/lib/api";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, [pathname]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    router.push("/login");
  };

  const navItems = [
    { href: "/student", label: "Sinh viên", icon: GraduationCap, roles: ["student", "super_admin", "lecturer", "hr_recruiter"] },
    { href: "/lecturer", label: "Giảng viên & HR", icon: Award, roles: ["lecturer", "hr_recruiter", "org_admin", "super_admin"] },
    { href: "/admin", label: "Super Admin", icon: LayoutDashboard, roles: ["super_admin"] },
    { href: "/billing", label: "Gói cước & VietQR", icon: CreditCard, roles: ["student", "lecturer", "hr_recruiter", "org_admin", "super_admin"] },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-vnpt-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-vnpt-700">
                VivaVerify <span className="text-sky-600">AI</span>
              </span>
              <span className="block text-[10px] font-medium text-slate-400 -mt-1">
                Sovereign Socratic SaaS
              </span>
            </div>
          </Link>

          {user && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems
                .filter((i) => i.roles.includes(user.role))
                .map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs lg:text-sm font-medium transition ${
                        active
                          ? "bg-vnpt-50 text-vnpt-600"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                <UserCircle2 className="h-4 w-4 text-vnpt-600" />
                <span className="font-semibold text-slate-700">{user.full_name}</span>
                <span className="rounded-full bg-vnpt-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-vnpt-700">
                  {user.role.replace("_", " ")}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/proof/VV-2026-PTIT-8841"
                className="hidden sm:inline-flex rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-vnpt-600"
              >
                Tra cứu Chứng thư
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-vnpt-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-vnpt-700 transition"
              >
                Đăng nhập / Dùng thử
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

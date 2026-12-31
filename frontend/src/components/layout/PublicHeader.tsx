"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { getHomeRouteForRole, getStoredUser } from "@/lib/auth";
import type { UserProfile } from "@/types";

export function PublicHeader() {
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const navItems = [
    { href: "/#cach-hoat-dong", label: "Cách hoạt động" },
    { href: "/#cho-truong-va-hr", label: "Cho Trường & HR" },
    { href: "/billing", label: "Bảng giá" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-surface/95 backdrop-blur no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-ink-primary font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base">VivaVerify AI</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <Link
              href={getHomeRouteForRole(user.role)}
              className="inline-flex min-h-[40px] items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover transition-colors"
            >
              Vào cổng làm việc
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              >
                Đăng nhập
              </Link>
              <Link
                href="/login?mode=register"
                className="inline-flex min-h-[40px] items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover transition-colors"
              >
                Bắt đầu dùng thử
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-surface px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-slate-200 pt-3 flex flex-col gap-2">
              {user ? (
                <Link
                  href={getHomeRouteForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white"
                >
                  Vào cổng làm việc
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-ink-primary"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/login?mode=register"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-lg bg-brand px-4 text-sm font-medium text-white"
                  >
                    Bắt đầu dùng thử
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

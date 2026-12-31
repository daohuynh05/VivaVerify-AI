"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck, CreditCard } from "lucide-react";
import { getHomeRouteForRole, getRoleLabel } from "@/lib/auth";
import type { UserProfile } from "@/types";

export interface AppShellProps {
  user: UserProfile | null;
  onLogout: () => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ user, onLogout, rightSlot, children }: AppShellProps) {
  const pathname = usePathname();
  const homeHref = getHomeRouteForRole(user?.role);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-surface no-print">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2.5 font-semibold text-ink-primary"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base tracking-tight">VivaVerify AI</span>
            </Link>

            <nav className="hidden items-center gap-1 sm:flex" aria-label="Điều hướng cổng làm việc">
              <Link
                href={homeHref}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === homeHref
                    ? "bg-blue-50 text-brand"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                }`}
              >
                Cổng làm việc
              </Link>
              <Link
                href="/billing"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === "/billing"
                    ? "bg-blue-50 text-brand"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                }`}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Gói cước
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {rightSlot}
            {user && (
              <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 md:flex">
                <div className="text-right leading-tight">
                  <p className="text-sm font-medium text-ink-primary">{user.full_name}</p>
                  <p className="text-xs text-ink-muted">
                    {getRoleLabel(user.role)}
                    {user.organization_name ? ` · ${user.organization_name}` : ""}
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={onLogout}
              aria-label="Đăng xuất"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-subtle hover:text-ink-primary cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

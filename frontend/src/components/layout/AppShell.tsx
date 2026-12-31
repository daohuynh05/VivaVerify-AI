"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, LayoutGrid, LogOut, ShieldCheck } from "lucide-react";
import { getHomeRouteForRole, getRoleLabel } from "@/lib/auth";
import type { UserProfile } from "@/types";

export interface AppShellProps {
  user: UserProfile | null;
  onLogout: () => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

function getInitials(name?: string | null): string {
  if (!name) return "VV";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function AppShell({ user, onLogout, rightSlot, children }: AppShellProps) {
  const pathname = usePathname();
  const homeHref = getHomeRouteForRole(user?.role);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-surface/95 shadow-[0_1px_2px_rgba(11,25,44,0.03)] backdrop-blur-sm no-print">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2.5 font-semibold text-ink-primary"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white shadow-sm">
                <ShieldCheck className="h-4 w-4 text-blue-300" aria-hidden="true" />
              </span>
              <span className="text-[15px] font-bold tracking-tight">VivaVerify AI</span>
            </Link>

            <nav
              className="hidden items-center gap-1 sm:flex"
              aria-label="Điều hướng cổng làm việc"
            >
              <Link
                href={homeHref}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === homeHref
                    ? "bg-navy/[0.06] text-ink-primary font-semibold"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                }`}
              >
                <LayoutGrid className="h-4 w-4 opacity-80" aria-hidden="true" />
                Cổng làm việc
              </Link>
              <Link
                href="/billing"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === "/billing"
                    ? "bg-navy/[0.06] text-ink-primary font-semibold"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
                }`}
              >
                <CreditCard className="h-4 w-4 opacity-80" aria-hidden="true" />
                Gói cước
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {rightSlot}
            {user && (
              <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 md:flex">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white"
                >
                  {getInitials(user.full_name)}
                </span>
                <div className="text-left leading-tight">
                  <p className="text-sm font-semibold text-ink-primary">{user.full_name}</p>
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
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:border-slate-300 hover:bg-subtle hover:text-ink-primary cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Strip */}
        <nav
          className="flex items-center gap-1 border-t border-slate-200/80 bg-canvas/80 px-4 py-1.5 sm:hidden"
          aria-label="Điều hướng di động"
        >
          <Link
            href={homeHref}
            className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
              pathname === homeHref
                ? "bg-surface text-ink-primary shadow-sm border border-slate-200/80"
                : "text-ink-secondary"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Cổng làm việc
          </Link>
          <Link
            href="/billing"
            className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
              pathname === "/billing"
                ? "bg-surface text-ink-primary shadow-sm border border-slate-200/80"
                : "text-ink-secondary"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Gói cước
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}

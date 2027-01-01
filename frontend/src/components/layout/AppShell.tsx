"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, LayoutGrid, LogOut } from "lucide-react";
import { BrandMark, Button } from "@/components/ui";
import { getHomeRouteForRole, getRoleLabel } from "@/lib/auth";
import { cn } from "@/lib/cn";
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
  return `${parts[parts.length - 2]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function AppShell({
  user,
  onLogout,
  rightSlot,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const homeHref = getHomeRouteForRole(user?.role);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto max-w-[1392px] px-4 pt-3 sm:px-6 sm:pt-4">
        <header className="no-print flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-line bg-paper px-4 py-2.5 shadow-card sm:px-5">
          <div className="flex items-center gap-5">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2.5 font-bold tracking-[-0.04em] text-ink"
            >
              <BrandMark tone="sage" />
              <span className="text-[17px]">
                VivaVerify{" "}
                <span className="text-xs font-semibold text-moss">AI</span>
              </span>
            </Link>

            <nav
              className="hidden items-center gap-1 sm:flex"
              aria-label="Điều hướng cổng làm việc"
            >
              <Link
                href={homeHref}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors",
                  pathname === homeHref
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                )}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                Cổng làm việc
              </Link>
              <Link
                href="/billing"
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors",
                  pathname === "/billing"
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                )}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Gói cước
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {rightSlot}
            {user && (
              <div className="hidden items-center gap-2.5 border-l border-line pl-3 md:flex">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-moss"
                >
                  {getInitials(user.full_name)}
                </span>
                <div className="text-left leading-tight">
                  <p className="text-sm font-semibold text-ink">
                    {user.full_name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {getRoleLabel(user.role)}
                    {user.organization_name
                      ? ` · ${user.organization_name}`
                      : ""}
                  </p>
                </div>
              </div>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={onLogout}
              aria-label="Đăng xuất"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </Button>
          </div>

          <nav
            className="flex w-full items-center gap-1.5 border-t border-line pt-2 sm:hidden"
            aria-label="Điều hướng di động"
          >
            <Link
              href={homeHref}
              className={cn(
                "inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-semibold",
                pathname === homeHref
                  ? "bg-ink text-white"
                  : "bg-canvas text-ink-muted"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Cổng làm việc
            </Link>
            <Link
              href="/billing"
              className={cn(
                "inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-semibold",
                pathname === "/billing"
                  ? "bg-ink text-white"
                  : "bg-canvas text-ink-muted"
              )}
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Gói cước
            </Link>
          </nav>
        </header>
      </div>

      <main className="mx-auto max-w-[1392px] px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

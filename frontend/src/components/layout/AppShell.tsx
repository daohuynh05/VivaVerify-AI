"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { CreditCard, LayoutGrid, LogOut, Menu, X } from "lucide-react";
import { BrandMark, Button } from "@/components/ui";
import { WARM_EASE } from "@/components/motion";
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
  const cleaned = name.replace(/\([^)]*\)/g, " ").trim();
  const parts = (cleaned || name).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VV";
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
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto max-w-[1392px] px-3 pt-3 sm:px-6 sm:pt-4">
        <header className="no-print rounded-[22px] border border-line bg-paper px-3 py-2 shadow-card sm:rounded-[24px] sm:px-5 sm:py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-5">
              <Link
                href={homeHref}
                className="inline-flex min-h-[42px] items-center gap-2 font-bold tracking-[-0.04em] text-ink sm:gap-2.5"
              >
                <BrandMark tone="sage" className="h-9 w-9 sm:h-10 sm:w-10" />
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

            <div className="flex items-center gap-2">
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
                className="hidden sm:inline-flex"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Đăng xuất</span>
              </Button>

              {/* Compact Mobile right controls: Avatar + Menu toggle */}
              {user && (
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-moss sm:hidden"
                >
                  {getInitials(user.full_name)}
                </span>
              )}

              <button
                type="button"
                aria-label={menuOpen ? "Đóng menu cổng làm việc" : "Mở menu cổng làm việc"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-canvas active:scale-95 sm:hidden"
              >
                {menuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <m.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: WARM_EASE }}
                className="overflow-hidden sm:hidden"
              >
                <div className="mt-2.5 space-y-2 border-t border-line pt-3 pb-1">
                  {user && (
                    <div className="rounded-xl bg-[#f4f2eb] px-3 py-2 text-xs">
                      <p className="font-semibold text-ink">{user.full_name}</p>
                      <p className="mt-0.5 text-ink-muted">
                        {getRoleLabel(user.role)}
                        {user.organization_name
                          ? ` · ${user.organization_name}`
                          : ""}
                      </p>
                    </div>
                  )}

                  <nav
                    className="grid grid-cols-2 gap-1.5"
                    aria-label="Điều hướng di động"
                  >
                    <Link
                      href={homeHref}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors",
                        pathname === homeHref
                          ? "bg-ink text-white"
                          : "bg-canvas text-ink hover:bg-[#e6e3d8]"
                      )}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                      Cổng làm việc
                    </Link>
                    <Link
                      href="/billing"
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors",
                        pathname === "/billing"
                          ? "bg-ink text-white"
                          : "bg-canvas text-ink hover:bg-[#e6e3d8]"
                      )}
                    >
                      <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                      Gói cước
                    </Link>
                  </nav>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Đăng xuất
                  </Button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </header>
      </div>

      <main className="mx-auto max-w-[1392px] px-4 py-5 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

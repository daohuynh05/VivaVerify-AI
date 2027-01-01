"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark, Button } from "@/components/ui";
import { WARM_EASE } from "@/components/motion";
import { getHomeRouteForRole, getStoredUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import type { UserProfile } from "@/types";

export interface PublicHeaderProps {
  floating?: boolean;
}

const NAV_ITEMS = [
  { href: "/#cach-hoat-dong", label: "Cách hoạt động" },
  { href: "/#tra-cuu", label: "Tra cứu chứng thư" },
  { href: "/billing", label: "Bảng giá" },
];

export function PublicHeader({ floating = false }: PublicHeaderProps) {
  const pathname = usePathname();
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setUser(getStoredUser());
  }, []);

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

  const ctaHref = user ? getHomeRouteForRole(user.role) : "/login";

  const mobileMenu = (
    <AnimatePresence initial={false}>
      {menuOpen && (
        <m.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2, ease: WARM_EASE }}
          className="overflow-hidden md:hidden"
        >
          <nav
            aria-label="Điều hướng di động"
            className={cn(
              "flex flex-col gap-1 border-t border-line pt-2.5 pb-1.5",
              floating ? "mt-2" : "mt-2 px-1 pb-3"
            )}
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                item.href === "/billing" && pathname === "/billing";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-semibold transition-colors",
                    isCurrent
                      ? "bg-mint/70 text-moss"
                      : "text-ink hover:bg-canvas"
                  )}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  );

  if (floating) {
    return (
      <header className="no-print rounded-[22px] border border-line bg-paper px-3 py-2 shadow-[0_8px_20px_-18px_rgba(48,44,35,0.4)] sm:rounded-[25px] sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl font-bold tracking-[-0.045em] text-ink sm:gap-2.5"
          >
            <BrandMark tone="dark" className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="text-[17px] sm:text-[19px]">
              VivaVerify
              <span className="ml-1 text-[12px] font-semibold text-moss sm:text-[13px]">
                AI
              </span>
            </span>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-x-7 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center rounded-md text-sm font-semibold text-ink-muted transition-colors hover:text-ink hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              variant="secondary"
              size="sm"
              asChild
              className="min-h-[38px] px-3 text-xs sm:px-4 sm:text-sm"
            >
              <Link href={ctaHref}>
                <span className="sm:hidden">{user ? "Vào cổng" : "Đăng nhập"}</span>
                <span className="hidden sm:inline">
                  {user ? "Vào cổng làm việc" : "Đăng nhập"}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </Link>
            </Button>

            <button
              type="button"
              aria-label={menuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-canvas active:scale-95 md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenu}
      </header>
    );
  }

  return (
    <header className="no-print border-b border-line/85 bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1392px] px-4 py-2.5 md:px-9">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl font-bold tracking-[-0.045em] text-ink sm:gap-2.5"
          >
            <BrandMark tone="dark" className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="text-[17px] sm:text-[19px]">
              VivaVerify
              <span className="ml-1 text-[12px] font-semibold text-moss sm:text-[13px]">
                AI
              </span>
            </span>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-x-6 text-sm font-medium whitespace-nowrap text-ink-muted md:flex lg:gap-8"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="grid min-h-[44px] items-center transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              variant="primary"
              size="sm"
              asChild
              className="min-h-[38px] px-3.5 text-xs sm:px-5 sm:text-sm"
            >
              <Link href={ctaHref}>
                <span className="sm:hidden">{user ? "Vào cổng" : "Đăng nhập"}</span>
                <span className="hidden sm:inline">
                  {user ? "Vào cổng làm việc" : "Đăng nhập"}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </Link>
            </Button>

            <button
              type="button"
              aria-label={menuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-[#f0eee5] active:scale-95 md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenu}
      </div>
    </header>
  );
}

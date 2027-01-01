"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark, Button } from "@/components/ui";
import { getHomeRouteForRole, getStoredUser } from "@/lib/auth";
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
  const [user, setUser] = React.useState<UserProfile | null>(null);

  React.useEffect(() => {
    setUser(getStoredUser());
  }, []);

  if (floating) {
    return (
      <header className="no-print flex flex-wrap items-center justify-between gap-x-3 rounded-[25px] border border-line bg-paper px-3.5 py-2 shadow-[0_8px_20px_-18px_rgba(48,44,35,0.4)] sm:px-5">
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl font-bold tracking-[-0.045em] text-ink"
        >
          <BrandMark tone="dark" />
          <span className="text-[19px]">
            VivaVerify
            <span className="ml-1 text-[13px] font-semibold text-moss">AI</span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="order-3 mt-1 flex w-full flex-wrap gap-x-5 border-t border-line pt-1 md:order-none md:mt-0 md:w-auto md:gap-x-7 md:border-0 md:pt-0"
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

        <Button
          variant="secondary"
          size="sm"
          asChild
          className="px-4"
        >
          <Link href={user ? getHomeRouteForRole(user.role) : "/login"}>
            {user ? "Vào cổng làm việc" : "Đăng nhập"}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>
    );
  }

  return (
    <header className="no-print border-b border-line/85 bg-canvas">
      <div className="mx-auto flex min-h-[74px] max-w-[1392px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2 md:px-9">
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl font-bold tracking-[-0.045em] text-ink"
        >
          <BrandMark tone="dark" />
          <span className="text-[19px]">
            VivaVerify
            <span className="ml-1 text-[13px] font-semibold text-moss">AI</span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-0 text-sm font-medium whitespace-nowrap text-ink-muted sm:order-none sm:w-auto lg:gap-8"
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

        <Button variant="primary" size="sm" asChild className="px-4 sm:px-5">
          <Link href={user ? getHomeRouteForRole(user.role) : "/login"}>
            {user ? "Vào cổng làm việc" : "Đăng nhập"}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </header>
  );
}

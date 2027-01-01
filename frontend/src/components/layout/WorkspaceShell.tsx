"use client";

import * as React from "react";
import Link from "next/link";
import * as m from "motion/react-m";
import { WARM_SPRING } from "@/components/motion";
import {
  AudioLines,
  BookOpen,
  CircleHelp,
  ClipboardList,
  CreditCard,
  History,
  LayoutGrid,
  LogOut,
} from "lucide-react";
import { BrandMark, Button, Modal } from "@/components/ui";
import { getRoleLabel } from "@/lib/auth";
import { cn } from "@/lib/cn";
import type { UserProfile } from "@/types";

export interface RailItem {
  id: string;
  label: string;
  icon: "viva" | "history" | "overview" | "courses" | "reviews";
}

export interface WorkspaceShellProps {
  kind: "student" | "lecturer";
  activeId: string;
  onSelectNav: (id: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
  hideRail?: boolean;
  children: React.ReactNode;
}

const RAIL_ICONS = {
  viva: AudioLines,
  history: History,
  overview: LayoutGrid,
  courses: BookOpen,
  reviews: ClipboardList,
};

const NAV_SETS: Record<"student" | "lecturer", RailItem[]> = {
  student: [
    { id: "home", label: "Phòng thi", icon: "viva" },
    { id: "history", label: "Lịch sử phiên", icon: "history" },
  ],
  lecturer: [
    { id: "home", label: "Tổng quan", icon: "overview" },
    { id: "courses", label: "Học phần", icon: "courses" },
    { id: "reviews", label: "Duyệt phiên", icon: "reviews" },
  ],
};

function getInitials(name?: string | null): string {
  if (!name) return "VV";
  const cleaned = name.replace(/\([^)]*\)/g, " ").trim();
  const parts = (cleaned || name).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[parts.length - 2]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function RailTooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+12px)] z-40 hidden -translate-x-1 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-elevated transition-all duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:inline-block"
    >
      {label}
    </span>
  );
}

export function WorkspaceShell({
  kind,
  activeId,
  onSelectNav,
  user,
  onLogout,
  hideRail = false,
  children,
}: WorkspaceShellProps) {
  const [modal, setModal] = React.useState<"" | "help" | "account">("");
  const navItems = NAV_SETS[kind];

  return (
    <div
      className={cn(
        "mx-auto grid min-h-screen w-full max-w-[1536px] grid-cols-[minmax(0,1fr)] content-start gap-3 px-3 py-3 md:flex md:gap-5 md:px-5 md:py-5",
        !hideRail && "md:flex-row"
      )}
    >
      {!hideRail && (
        <aside className="no-print flex items-center gap-1 overflow-x-auto rounded-[24px] border border-line bg-rail p-2 md:sticky md:top-5 md:h-[calc(100dvh-40px)] md:w-[68px] md:shrink-0 md:flex-col md:gap-2 md:overflow-visible md:py-4">
          <Link
            href="/"
            aria-label="Về trang chủ VivaVerify AI"
            className="group relative mr-1 grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-150 hover:scale-105 active:scale-95 md:mr-0 md:mb-5"
          >
            <BrandMark tone="sage" />
            <RailTooltip label="Trang chủ VivaVerify" />
          </Link>

          <nav
            aria-label="Khu vực làm việc"
            className="flex items-center gap-1 md:flex-col md:gap-2"
          >
            {navItems.map((item) => {
              const Icon = RAIL_ICONS[item.icon];
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelectNav(item.id)}
                  className={cn(
                    "group relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors cursor-pointer active:scale-95",
                    isActive
                      ? "text-white"
                      : "text-ink hover:bg-[#e8e6dc]"
                  )}
                >
                  {isActive && (
                    <m.span
                      layoutId={`vv-rail-active-${kind}`}
                      transition={WARM_SPRING}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-[19px] w-[19px] transition-transform duration-200 group-hover:scale-110"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <RailTooltip label={item.label} />
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1 md:mt-auto md:ml-0 md:flex-col md:gap-2">
            <Link
              href="/billing"
              aria-label="Gói cước"
              className="group relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-canvas active:scale-95"
            >
              <CreditCard className="h-[19px] w-[19px] transition-transform duration-200 group-hover:scale-110" strokeWidth={1.65} aria-hidden="true" />
              <RailTooltip label="Gói cước & VietQR" />
            </Link>
            <button
              type="button"
              aria-label="Hỗ trợ"
              onClick={() => setModal("help")}
              className="group relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-canvas active:scale-95 cursor-pointer"
            >
              <CircleHelp className="h-[19px] w-[19px] transition-transform duration-200 group-hover:scale-110" strokeWidth={1.65} aria-hidden="true" />
              <RailTooltip label="Hướng dẫn Socratic" />
            </button>
            <button
              type="button"
              aria-label="Tài khoản và đăng xuất"
              onClick={() => setModal("account")}
              className="group relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-moss transition-all duration-150 hover:scale-105 hover:bg-[#d5e3cc] active:scale-95 cursor-pointer"
            >
              {getInitials(user?.full_name)}
              <RailTooltip
                label={
                  user
                    ? `${user.full_name} · ${getRoleLabel(user.role)}`
                    : "Tài khoản"
                }
              />
            </button>
          </div>
        </aside>
      )}

      <main className="w-full min-w-0 flex-1">{children}</main>

      <Modal
        open={modal === "help"}
        onClose={() => setModal("")}
        title="Trợ giúp vấn đáp Socratic"
        description="Mỗi câu hỏi bám sát một đoạn trích cụ thể và số trang trong bài nộp của bạn."
      >
        <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
          <p>
            • <strong className="text-ink">Luyện tập (Mock):</strong> Nhận phản hồi và phản ví dụ Socratic ngay sau mỗi câu, không tính điểm chính thức.
          </p>
          <p>
            • <strong className="text-ink">Thi xác thực (Verified):</strong> Yêu cầu ký đồng thuận Nghị định 13/2023/NĐ-CP và kiểm tra camera hiện diện để gửi Giảng viên / HR duyệt Chứng thư.
          </p>
          <p>
            • Trong mỗi câu hỏi, bạn được bấm <strong className="text-ink">Xin hỏi cách khác</strong> tối đa 1 lần mà không bị trừ điểm.
          </p>
        </div>
      </Modal>

      <Modal
        open={modal === "account"}
        onClose={() => setModal("")}
        title="Tài khoản của bạn"
        description={
          user
            ? `${user.full_name} · ${getRoleLabel(user.role)}${
                user.organization_name ? ` · ${user.organization_name}` : ""
              }`
            : "Đang tải thông tin tài khoản"
        }
      >
        {user && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-[#f7f6f0] p-4 text-sm">
              <p className="font-mono text-xs text-ink-muted">{user.email}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                <span>
                  Lượt Mock:{" "}
                  <strong className="font-mono text-ink">
                    {user.is_pro ? "Không giới hạn" : user.mock_quota_remaining}
                  </strong>
                </span>
                <span>
                  Lượt Verified:{" "}
                  <strong className="font-mono text-ink">
                    {user.verified_quota_remaining}
                  </strong>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="secondary" asChild>
                <Link href="/billing" onClick={() => setModal("")}>
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Quản lý gói cước
                </Link>
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setModal("");
                  onLogout();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Đăng xuất
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

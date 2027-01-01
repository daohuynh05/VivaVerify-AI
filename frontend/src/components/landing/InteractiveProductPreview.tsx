"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowUpRight, AudioLines, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { WARM_EASE, WARM_SPRING } from "@/components/motion";
import { cn } from "@/lib/cn";

interface PreviewTurn {
  indexLabel: string;
  tag: string;
  tone: "mint" | "peach" | "sky";
  question: string;
  page: number;
  quote: string;
}

const CYCLE_MS = 5500;

const PREVIEW_TURNS: PreviewTurn[] = [
  {
    indexLabel: "01",
    tag: "Bẻ lái giả định",
    tone: "peach",
    question:
      "Nếu tỷ lệ khách hàng rời bỏ giảm xuống 1%, bạn còn chọn XGBoost kết hợp SMOTE không?",
    page: 4,
    quote:
      "Nhóm sử dụng SMOTE để cân bằng dữ liệu huấn luyện trước khi chạy XGBoost.",
  },
  {
    indexLabel: "02",
    tag: "Bảo vệ lựa chọn",
    tone: "mint",
    question:
      "Vì sao bạn tách Stratified Split trước khi chuẩn hóa đặc trưng thay vì chuẩn hóa toàn tập dữ liệu?",
    page: 2,
    quote:
      "Dữ liệu đầu vào được chuẩn hóa StandardScaler và chia 80/20 theo phân bố nhãn.",
  },
  {
    indexLabel: "03",
    tag: "Hỏi chéo nhóm",
    tone: "sky",
    question:
      "Thành viên B tối ưu ngưỡng phân loại theo F1-Score, còn bạn chọn Recall — hai quyết định này tác động nhau thế nào?",
    page: 7,
    quote:
      "Ngưỡng quyết định được điều chỉnh về 0.35 nhằm giảm bỏ sót khách hàng rời bỏ.",
  },
];

export function InteractiveProductPreview() {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const tiltRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PREVIEW_TURNS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
        !window.matchMedia?.("(hover: hover)").matches)
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = (px * 7).toFixed(2); // max +-3.5deg
    const rotX = (-py * 6).toFixed(2); // max +-3deg
    el.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  };

  const resetTilt = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    }
  };

  const current = PREVIEW_TURNS[activeIdx];

  return (
    <figure
      aria-label="Bản xem trước phòng thi và chứng thư mẫu"
      onMouseEnter={() => setPaused(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setPaused(false);
        resetTilt();
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative isolate min-w-0 overflow-hidden rounded-[30px] border border-[#d6ddce] bg-[#e5eadf] px-4 pt-4 pb-6 sm:px-6 sm:pt-5 lg:px-7"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 560 420"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      >
        <defs>
          <pattern
            id="preview-dots"
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1.5" cy="1.5" r="1" fill="#a4b198" fillOpacity=".48" />
          </pattern>
        </defs>
        <path fill="url(#preview-dots)" d="M0 0h560v420H0z" />
        <g
          fill="none"
          stroke="#a1b096"
          strokeOpacity=".65"
          className="vv-orbit-slow"
        >
          <ellipse
            cx="484"
            cy="338"
            rx="124"
            ry="95"
            transform="rotate(-30 484 338)"
          />
          <ellipse
            cx="484"
            cy="338"
            rx="151"
            ry="116"
            transform="rotate(-30 484 338)"
          />
          <ellipse
            cx="484"
            cy="338"
            rx="178"
            ry="137"
            transform="rotate(-30 484 338)"
          />
        </g>
      </svg>

      <figcaption className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold text-moss">
        <span className="flex items-center gap-2">
          <span className="vv-radar-dot h-2 w-2 rounded-full bg-[#607a58] text-[#607a58]" />
          Xem trước sản phẩm
        </span>

        <div
          className="inline-flex items-center gap-1 rounded-full bg-paper/80 p-0.5 backdrop-blur-[2px]"
          role="tablist"
          aria-label="Chọn câu hỏi mẫu"
        >
          {PREVIEW_TURNS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.indexLabel}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "relative rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                  isSelected ? "text-white" : "text-moss hover:bg-mint/70"
                )}
              >
                {isSelected && (
                  <m.span
                    layoutId="vv-preview-tab"
                    transition={WARM_SPRING}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10">{item.indexLabel}</span>
              </button>
            );
          })}
        </div>
      </figcaption>

      <div
        ref={tiltRef}
        className="transition-transform duration-200 ease-out will-change-transform"
      >
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-paper shadow-[0_16px_32px_-20px_rgba(68,84,61,0.45)]">
          {/* Slow Moss Border Beam (60fps GPU-only) */}
          <span aria-hidden="true" className="vv-border-beam" />

          {/* Auto-advance subtle progress bar */}
          <div
            aria-hidden="true"
            className="h-[2.5px] w-full overflow-hidden bg-[#eceae0]"
          >
            {!paused && (
              <m.div
                key={`progress-${activeIdx}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
                className="h-full origin-left bg-[#607a58]/70"
              />
            )}
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
            <span className="flex items-center gap-2 text-sm font-bold text-ink">
              <AudioLines className="h-4 w-4 text-moss" aria-hidden="true" />
              Phòng vấn đáp Socratic
            </span>
            <Badge tone="neutral">Câu {current.indexLabel} / 04</Badge>
          </div>

          <div className="relative z-10 min-h-[208px] p-4 sm:min-h-[196px] sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={current.indexLabel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: WARM_EASE }}
              >
                <Badge tone={current.tone}>{current.tag}</Badge>
                <p className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-ink sm:text-[21px]">
                  {current.question}
                </p>
                <blockquote className="mt-3 rounded-xl border border-line bg-[#f2f0e8] px-3.5 py-2.5 text-sm leading-relaxed text-ink-muted">
                  <strong className="mr-1.5 font-mono text-xs text-moss">
                    [Trang {current.page}]
                  </strong>
                  “{current.quote}”
                </blockquote>
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Ambient floating Proof Card badge */}
        <div className="vv-float-slow relative mt-3.5 ml-auto max-w-[350px]">
          <Link
            href="/proof/VV-2026-PTIT-8841"
            className="vv-sheen group flex min-h-[44px] items-center gap-3 rounded-2xl border border-[#d1dbca] bg-paper p-3 shadow-[0_12px_28px_-16px_rgba(68,84,61,0.52)] transition-all duration-200 hover:-translate-y-0.5 hover:border-moss"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-moss transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105">
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-ink">
                Chứng thư mẫu
              </span>
              <span className="block break-words font-mono text-xs text-ink-muted">
                VV-2026-PTIT-8841
              </span>
            </span>
            <span className="hidden sm:inline-flex">
              <Badge tone="mint">Đã duyệt</Badge>
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-moss transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </figure>
  );
}

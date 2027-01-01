"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  History,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  RadixTabs,
  RadixTabsContent,
  RadixTabsList,
  RadixTabsTrigger,
  Skeleton,
} from "@/components/ui";
import { formatDateVi, formatScore } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { VivaSessionDetail } from "@/types";

export interface SessionHistoryListProps {
  sessions: VivaSessionDetail[];
  loading: boolean;
  onSelectSession: (session: VivaSessionDetail) => void;
}

export function SessionHistoryList({
  sessions,
  loading,
  onSelectSession,
}: SessionHistoryListProps) {
  const [filter, setFilter] = React.useState<"unfinished" | "all">("all");
  const [expanded, setExpanded] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (filter === "unfinished") {
      return sessions.filter(
        (s) => s.status === "uploaded" || s.status === "in_progress"
      );
    }
    return sessions;
  }, [sessions, filter]);

  const visible = expanded ? filtered : filtered.slice(0, 3);

  return (
    <Card
      id="lich-su-phien"
      variant="default"
      padding="none"
      className="min-w-0 scroll-mt-4 self-start px-4 py-5 sm:px-5 sm:py-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#efede5] text-moss">
          <History className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h2 className="text-[17px] font-bold tracking-[-0.03em] text-ink">
          Lịch sử phiên của tôi
        </h2>
      </div>

      <RadixTabs
        value={filter}
        onValueChange={(v) => {
          setFilter(v as "unfinished" | "all");
          setExpanded(false);
        }}
        className="mt-4"
      >
        <RadixTabsList
          variant="segmented"
          aria-label="Lọc lịch sử phiên"
          className="grid-cols-2"
        >
          <RadixTabsTrigger value="unfinished" variant="segmented">
            Đang dở
          </RadixTabsTrigger>
          <RadixTabsTrigger value="all" variant="segmented">
            Tất cả
          </RadixTabsTrigger>
        </RadixTabsList>

        <RadixTabsContent value={filter} className="mt-4 space-y-3">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              className="py-8"
              icon={<BookOpen className="h-5 w-5" />}
              title={
                filter === "unfinished"
                  ? "Không có phiên đang dở"
                  : "Chưa có phiên vấn đáp nào"
              }
              description={
                filter === "unfinished"
                  ? "Tất cả các phiên bạn bắt đầu đều đã hoàn tất."
                  : "Chọn một học phần bên trái để bắt đầu phiên luyện tập đầu tiên."
              }
            />
          ) : (
            <>
              {visible.map((s) => {
                const inFlight =
                  s.status === "uploaded" || s.status === "in_progress";
                const score = s.lecturer_final_score ?? s.overall_score;
                const answeredCount = s.turns.filter((t) =>
                  Boolean(t.student_answer)
                ).length;

                return (
                  <article
                    key={s.id}
                    className={cn(
                      "rounded-2xl border px-3.5 py-3.5 transition-colors",
                      inFlight
                        ? "border-[#dbdfcf] bg-[#f1f3eb]"
                        : "border-line bg-[#f7f6f0]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="min-w-0 break-words text-sm font-semibold leading-snug text-ink">
                        {s.assignment_title}
                      </h3>
                      {!inFlight && (
                        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-ink">
                          {formatScore(score)}
                          <span className="font-normal text-ink-muted">/10</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge tone={s.mode === "verified" ? "sky" : "neutral"}>
                        {s.mode === "verified" ? "Verified" : "Mock"}
                      </Badge>
                      {inFlight ? (
                        <Badge tone="peach">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[#9b6b44]"
                            aria-hidden="true"
                          />
                          {s.status === "uploaded" ? "Chờ đồng thuận" : "Đang thi"}
                        </Badge>
                      ) : s.lecturer_approved ? (
                        <Badge tone="mint">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          GV đã duyệt
                        </Badge>
                      ) : s.diagnosis_label === "cognitive_misconception" ? (
                        <Badge tone="peach">Ngộ nhận tư duy</Badge>
                      ) : s.diagnosis_label === "surface_ai_copy" ? (
                        <Badge tone="rose">Cảnh báo AI</Badge>
                      ) : (
                        <Badge tone="mint">Hoàn tất</Badge>
                      )}
                    </div>

                    <div className="mt-2.5 flex min-h-[40px] flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-ink-muted">
                        {inFlight ? (
                          <span className="font-mono tabular-nums">
                            Câu {Math.min(s.max_questions, answeredCount + 1)}/
                            {s.max_questions}
                          </span>
                        ) : (
                          formatDateVi(s.created_at)
                        )}
                      </span>

                      {inFlight ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onSelectSession(s)}
                        >
                          Tiếp tục
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      ) : s.proof_card_code ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelectSession(s)}
                            className="inline-flex min-h-[36px] items-center gap-0.5 rounded-full px-2.5 text-xs font-semibold text-ink-muted hover:bg-canvas hover:text-ink cursor-pointer"
                          >
                            Chi tiết
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <Link
                            href={`/proof/${s.proof_card_code}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink hover:bg-canvas"
                          >
                            Chứng thư
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectSession(s)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink hover:bg-canvas cursor-pointer"
                        >
                          Xem chi tiết
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}

              {filtered.length > 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? "Thu gọn lịch sử" : "Xem thêm phiên"}
                  <ArrowDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      expanded && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </Button>
              )}
            </>
          )}
        </RadixTabsContent>
      </RadixTabs>
    </Card>
  );
}

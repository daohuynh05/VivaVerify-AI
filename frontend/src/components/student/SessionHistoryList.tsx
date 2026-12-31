"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Play } from "lucide-react";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { formatDateVi, formatScore } from "@/lib/api";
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
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/90 bg-canvas/60 px-5 py-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-ink-primary">
            Lịch sử phiên của tôi
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Tiếp tục phiên đang dở hoặc mở lại Chứng thư đã cấp.
          </p>
        </div>
        {!loading && sessions.length > 0 && (
          <span className="rounded-full bg-subtle px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-ink-secondary">
            {sessions.length}
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-5">
          <EmptyState
            className="border-0 py-8"
            icon={<BookOpen className="h-5 w-5" />}
            title="Chưa có phiên vấn đáp nào"
            description="Chọn một học phần bên trái và thử lượt Mock đầu tiên để làm quen."
          />
        </div>
      ) : (
        <ul className="divide-y divide-slate-200/80">
          {sessions.map((s) => {
            const inFlight = s.status === "uploaded" || s.status === "in_progress";
            const score = s.lecturer_final_score ?? s.overall_score;
            return (
              <li
                key={s.id}
                className="px-5 py-4 transition-colors hover:bg-canvas/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={s.mode === "verified" ? "verified" : "brand"}>
                        {s.mode === "verified" ? "Verified" : "Mock"}
                      </Badge>
                      <Badge tone={inFlight ? "warning" : "neutral"}>
                        {s.status === "uploaded"
                          ? "Chờ đồng thuận"
                          : s.status === "in_progress"
                          ? "Đang thi"
                          : s.status === "reviewed"
                          ? "GV đã duyệt"
                          : "Hoàn tất"}
                      </Badge>
                    </div>
                    <h3 className="mt-2 truncate text-sm font-semibold text-ink-primary">
                      {s.assignment_title}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatDateVi(s.created_at)}
                    </p>
                  </div>

                  {!inFlight && (
                    <div className="shrink-0 text-right">
                      <span className="font-mono text-lg font-bold tabular-nums text-ink-primary">
                        {formatScore(score)}
                      </span>
                      <span className="block font-mono text-[10px] text-ink-muted">
                        / 10
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant={inFlight ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => onSelectSession(s)}
                  >
                    {inFlight && <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                    {inFlight ? "Tiếp tục phiên thi" : "Xem chi tiết"}
                  </Button>
                  {s.proof_card_code && (
                    <Link
                      href={`/proof/${s.proof_card_code}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-brand transition-colors hover:bg-blue-50"
                    >
                      Chứng thư
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

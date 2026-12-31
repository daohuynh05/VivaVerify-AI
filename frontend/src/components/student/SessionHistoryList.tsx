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
    <Card padding="md">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-ink-primary">Lịch sử phiên của tôi</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Tiếp tục phiên đang dở hoặc mở lại Chứng thư đã hoàn thành.
        </p>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState
          className="mt-4 border-0 py-8"
          icon={<BookOpen className="h-5 w-5" />}
          title="Chưa có phiên vấn đáp nào"
          description="Chọn một học phần bên trái và thử lượt Mock đầu tiên để làm quen."
        />
      ) : (
        <div className="mt-4 space-y-3">
          {sessions.map((s) => {
            const inFlight = s.status === "uploaded" || s.status === "in_progress";
            const score = s.lecturer_final_score ?? s.overall_score;
            return (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 bg-canvas p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-2">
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
                    <span className="font-mono text-base font-bold tabular-nums text-ink-primary">
                      {formatScore(score)}
                    </span>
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
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-brand hover:bg-blue-50"
                    >
                      Chứng thư
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

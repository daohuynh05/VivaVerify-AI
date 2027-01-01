"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
} from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { formatDateVi, formatScore } from "@/lib/api";
import type { DiagnosisLabel, VivaSessionDetail } from "@/types";

const DIAG_LABELS: Record<
  DiagnosisLabel,
  { label: string; tone: "mint" | "peach" | "rose" }
> = {
  genuine_mastery: { label: "Làm chủ Kiến thức Thật", tone: "mint" },
  cognitive_misconception: {
    label: "Tự làm — Có Ngộ nhận Tư duy",
    tone: "peach",
  },
  surface_ai_copy: { label: "Cảnh báo Sao chép AI Rỗng", tone: "rose" },
};

export interface SessionResultProps {
  session: VivaSessionDetail;
  onBack: () => void;
}

export function SessionResult({ session, onBack }: SessionResultProps) {
  const [copied, setCopied] = React.useState(false);
  const diag = session.diagnosis_label
    ? DIAG_LABELS[session.diagnosis_label]
    : null;
  const finalScore = session.lecturer_final_score ?? session.overall_score;

  const copyProofUrl = async () => {
    if (!session.proof_card_code) return;
    try {
      const url = `${window.location.origin}/proof/${session.proof_card_code}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại cổng Sinh viên
        </Button>

        {session.proof_card_code && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void copyProofUrl()}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-moss" aria-hidden="true" />
                  Đã sao chép liên kết
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Sao chép link Chứng thư
                </>
              )}
            </Button>
            <Button variant="primary" size="sm" asChild>
              <Link href={`/proof/${session.proof_card_code}`}>
                Mở Chứng thư công khai
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Warm Certificate-Style Summary Folio */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-5 border-b border-line bg-[#f7f6f0] px-6 py-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={session.mode === "verified" ? "sky" : "neutral"}>
                {session.mode === "verified" ? "Verified Viva" : "Mock Viva"}
              </Badge>
              {session.lecturer_approved && (
                <Badge tone="mint">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Đã được Giảng viên / HR duyệt
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-snug tracking-[-0.045em] text-ink sm:text-3xl">
              {session.assignment_title}
            </h1>
            <p className="mt-1.5 text-xs text-ink-muted">
              Hoàn tất: {formatDateVi(session.completed_at)} · Mã Chứng thư:{" "}
              <span className="font-mono font-semibold text-ink">
                {session.proof_card_code ?? "—"}
              </span>
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-[#d6dfce] bg-[#eef2e8] px-5 py-4 text-left sm:min-w-[200px]">
            <p className="text-xs font-medium text-ink-muted">Điểm tổng kết</p>
            <p className="mt-1 font-mono text-4xl font-semibold tabular-nums tracking-tight text-ink">
              {formatScore(finalScore)}
              <span className="text-base font-normal text-ink-muted"> / 10</span>
            </p>
            {diag && (
              <div className="mt-2">
                <Badge tone={diag.tone}>{diag.label}</Badge>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="text-base font-bold text-ink">Tóm tắt đánh giá</h2>
            {session.summary_text ? (
              <p className="text-sm leading-relaxed text-ink-muted">
                {session.summary_text}
              </p>
            ) : (
              <p className="text-sm text-ink-muted">
                Phiên vấn đáp đã hoàn thành và ghi nhận đầy đủ các lượt trả lời.
              </p>
            )}

            {session.lecturer_comment && (
              <div className="rounded-2xl border border-line bg-[#f7f6f0] p-4">
                <p className="text-xs font-bold text-moss">
                  Nhận xét của Giảng viên / HR
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {session.lecturer_comment}
                </p>
              </div>
            )}
          </div>

          {session.rubric_scores.length > 0 && (
            <div className="lg:col-span-6">
              <div className="flex items-center justify-between border-b border-line pb-2 text-xs font-semibold text-ink-muted">
                <span>Điểm theo tiêu chí Rubric</span>
                <span className="font-mono">/ 10</span>
              </div>
              <div className="mt-3 space-y-3.5">
                {session.rubric_scores.map((r, i) => (
                  <div key={`${r.criterion}-${i}`}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-ink">{r.criterion}</span>
                      <span className="font-mono font-semibold tabular-nums text-ink">
                        {formatScore(r.score)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e9e6dc]">
                      <div
                        className="h-full rounded-full bg-[#6d8a67]"
                        style={{
                          width: `${Math.min(100, Math.max(0, r.score * 10))}%`,
                        }}
                      />
                    </div>
                    {r.evidence && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {r.evidence}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Hairline-Divided Socratic Transcript */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="border-b border-line bg-[#f7f6f0] px-6 py-4">
          <h2 className="text-base font-bold text-ink">
            Chi tiết {session.turns.length} lượt hỏi – đáp Socratic
          </h2>
        </div>

        <ol className="divide-y divide-line">
          {session.turns.map((t) => (
            <li key={t.id} className="space-y-3 px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-moss">
                  Câu {t.turn_index} · [Trang {t.citation_page}]
                </span>
                <Badge tone="mint">
                  Điểm lượt: {formatScore(t.turn_score)} / 10
                </Badge>
              </div>

              <p className="text-base font-semibold leading-relaxed text-ink">
                {t.question_text}
              </p>

              <div className="rounded-2xl bg-[#f7f6f0] px-4 py-3 text-sm text-ink">
                <span className="block text-xs font-semibold text-ink-muted">
                  Câu trả lời của bạn
                </span>
                <p className="mt-1 leading-relaxed">
                  {t.student_answer || "—"}
                </p>
              </div>

              {t.ai_feedback && (
                <p className="text-xs leading-relaxed text-ink-muted">
                  <strong className="font-semibold text-ink">Đánh giá:</strong>{" "}
                  {t.ai_feedback}
                </p>
              )}
              {t.socratic_counterexample && (
                <Alert tone="warning" title="Phản ví dụ Socratic">
                  {t.socratic_counterexample}
                </Alert>
              )}
            </li>
          ))}
        </ol>

        <div className="flex justify-end border-t border-line bg-[#f7f6f0] px-6 py-4">
          <Button variant="primary" onClick={onBack}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Bắt đầu phiên vấn đáp khác
          </Button>
        </div>
      </Card>
    </div>
  );
}

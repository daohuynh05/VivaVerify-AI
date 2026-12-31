"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, ExternalLink, RotateCcw } from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { formatDateVi, formatScore } from "@/lib/api";
import type { DiagnosisLabel, VivaSessionDetail } from "@/types";

const DIAG_LABELS: Record<
  DiagnosisLabel,
  { label: string; tone: "verified" | "warning" | "danger" }
> = {
  genuine_mastery: { label: "Làm chủ Kiến thức Thật", tone: "verified" },
  cognitive_misconception: { label: "Tự làm — Có Ngộ nhận Tư duy", tone: "warning" },
  surface_ai_copy: { label: "Cảnh báo Sao chép AI Rỗng", tone: "danger" },
};

export interface SessionResultProps {
  session: VivaSessionDetail;
  onBack: () => void;
}

export function SessionResult({ session, onBack }: SessionResultProps) {
  const [copied, setCopied] = React.useState(false);
  const diag = session.diagnosis_label ? DIAG_LABELS[session.diagnosis_label] : null;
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại cổng Sinh viên
        </Button>

        {session.proof_card_code && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => void copyProofUrl()}>
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-verified" aria-hidden="true" />
                  Đã sao chép liên kết
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Sao chép link Chứng thư
                </>
              )}
            </Button>
            <Link
              href={`/proof/${session.proof_card_code}`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-hover"
            >
              Mở Chứng thư công khai
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Executive Assessment Summary Folio (Deep Navy Masthead + Hairline Rubric Ledger) */}
      <Card variant="elevated" padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-4 bg-navy px-6 py-6 text-white sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-0.5 font-mono text-xs font-semibold ${
                  session.mode === "verified"
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                    : "bg-blue-500/20 text-blue-200 ring-1 ring-inset ring-blue-400/30"
                }`}
              >
                {session.mode === "verified" ? "Verified Viva" : "Mock Viva"}
              </span>
              {diag && <Badge tone={diag.tone}>{diag.label}</Badge>}
            </div>
            <h1 className="mt-3 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
              {session.assignment_title}
            </h1>
            <p className="mt-1.5 text-xs text-slate-300">
              Hoàn tất: {formatDateVi(session.completed_at)} · Mã Chứng thư:{" "}
              <span className="font-mono font-semibold text-white">
                {session.proof_card_code ?? "—"}
              </span>
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-xs text-slate-300">Điểm tổng kết</p>
            <p className="mt-0.5 font-mono text-4xl font-semibold tabular-nums tracking-tight text-emerald-300">
              {formatScore(finalScore)}
              <span className="text-base font-normal text-slate-400"> / 10</span>
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200/80">
          {(session.summary_text || session.lecturer_comment) && (
            <div className="space-y-4 px-6 py-5">
              {session.summary_text && (
                <p className="max-w-[75ch] text-sm leading-relaxed text-ink-secondary">
                  {session.summary_text}
                </p>
              )}
              {session.lecturer_comment && (
                <Alert tone="success" title="Nhận xét của Giảng viên / HR">
                  {session.lecturer_comment}
                </Alert>
              )}
            </div>
          )}

          {session.rubric_scores.length > 0 && (
            <div className="px-6 py-5">
              <h2 className="text-sm font-semibold text-ink-primary">
                Điểm theo tiêu chí Rubric
              </h2>
              <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {session.rubric_scores.map((r, i) => (
                  <div
                    key={`${r.criterion}-${i}`}
                    className="border-t border-slate-200/80 pt-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-ink-primary">{r.criterion}</span>
                      <span className="font-mono font-semibold tabular-nums text-brand">
                        {formatScore(r.score)} / 10
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{
                          width: `${Math.min(100, Math.max(0, r.score * 10))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {r.evidence}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Hairline-Divided Socratic Transcript (Zero nested boxes) */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/90 bg-canvas/70 px-6 py-4">
          <h2 className="text-base font-bold tracking-tight text-ink-primary">
            Chi tiết {session.turns.length} lượt hỏi – đáp Socratic
          </h2>
        </div>

        <ol className="divide-y divide-slate-200/80">
          {session.turns.map((t) => (
            <li key={t.id} className="space-y-3 px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-brand">
                  Câu {t.turn_index} · Trang {t.citation_page}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-ink-primary">
                  Điểm lượt: {formatScore(t.turn_score)} / 10
                </span>
              </div>

              <p className="font-display text-base font-medium leading-relaxed text-ink-primary sm:text-lg">
                {t.question_text}
              </p>

              <div className="rounded-lg bg-canvas px-4 py-3 text-sm text-ink-primary">
                <span className="block text-xs font-medium text-ink-muted">
                  Câu trả lời của bạn
                </span>
                <p className="mt-1 leading-relaxed">{t.student_answer || "—"}</p>
              </div>

              {t.ai_feedback && (
                <p className="text-xs leading-relaxed text-ink-secondary">
                  <strong className="font-semibold text-ink-primary">Đánh giá:</strong>{" "}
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

        <div className="flex justify-end border-t border-slate-200/80 bg-canvas/50 px-6 py-4">
          <Button variant="primary" onClick={onBack}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Bắt đầu phiên vấn đáp khác
          </Button>
        </div>
      </Card>
    </div>
  );
}

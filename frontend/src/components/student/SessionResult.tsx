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
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-hover"
            >
              Mở Chứng thư công khai
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <Card padding="lg">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={session.mode === "verified" ? "verified" : "brand"}>
                {session.mode === "verified" ? "Verified Viva" : "Mock Viva"}
              </Badge>
              {diag && <Badge tone={diag.tone}>{diag.label}</Badge>}
            </div>
            <h1 className="mt-2 text-xl font-bold text-ink-primary sm:text-2xl">
              {session.assignment_title}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Hoàn tất: {formatDateVi(session.completed_at)} · Mã Chứng thư:{" "}
              <span className="font-mono font-semibold text-ink-primary">
                {session.proof_card_code ?? "—"}
              </span>
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-ink-muted">Điểm tổng kết</p>
            <p className="font-mono text-3xl font-bold tabular-nums text-ink-primary">
              {formatScore(finalScore)}
              <span className="text-base font-normal text-ink-muted"> / 10</span>
            </p>
          </div>
        </div>

        {session.summary_text && (
          <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
            {session.summary_text}
          </p>
        )}

        {session.lecturer_comment && (
          <Alert tone="success" title="Nhận xét của Giảng viên / HR" className="mt-4">
            {session.lecturer_comment}
          </Alert>
        )}

        {/* Rubric Scores */}
        {session.rubric_scores.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-ink-primary">Điểm theo tiêu chí Rubric</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {session.rubric_scores.map((r, i) => (
                <div key={`${r.criterion}-${i}`} className="rounded-lg border border-slate-200 bg-canvas p-3.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-ink-primary">{r.criterion}</span>
                    <span className="font-mono font-semibold tabular-nums text-brand">
                      {formatScore(r.score)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{r.evidence}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Full Turn-by-Turn Transcript */}
      <Card padding="lg">
        <h2 className="text-base font-semibold text-ink-primary">
          Chi tiết {session.turns.length} lượt hỏi – đáp Socratic
        </h2>
        <div className="mt-4 space-y-4">
          {session.turns.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-canvas p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-brand">
                  Câu {t.turn_index} · Trang {t.citation_page}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-ink-primary">
                  Điểm lượt: {formatScore(t.turn_score)} / 10
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-ink-primary">{t.question_text}</p>
              <div className="mt-3 rounded-lg border border-slate-200 bg-surface p-3 text-sm text-ink-secondary">
                <span className="block text-xs font-semibold text-ink-muted">Câu trả lời của bạn:</span>
                <p className="mt-1 text-ink-primary">{t.student_answer || "—"}</p>
              </div>
              {t.ai_feedback && (
                <p className="mt-2.5 text-xs text-ink-secondary">
                  <strong className="text-ink-primary">Đánh giá:</strong> {t.ai_feedback}
                </p>
              )}
              {t.socratic_counterexample && (
                <p className="mt-1.5 text-xs text-amber-900">
                  <strong>Phản ví dụ Socratic:</strong> {t.socratic_counterexample}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="primary" onClick={onBack}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Bắt đầu phiên vấn đáp khác
          </Button>
        </div>
      </Card>
    </div>
  );
}

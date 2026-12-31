"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, ShieldAlert, X } from "lucide-react";
import { Alert, Badge, Button, Skeleton } from "@/components/ui";
import { apiFetch, ApiError, formatDateVi, formatScore } from "@/lib/api";
import type { VivaSessionDetail } from "@/types";

export interface SessionReviewDrawerProps {
  sessionId: number | null;
  onClose: () => void;
  onReviewed: (updated: VivaSessionDetail) => void;
}

export function SessionReviewDrawer({
  sessionId,
  onClose,
  onReviewed,
}: SessionReviewDrawerProps) {
  const [detail, setDetail] = React.useState<VivaSessionDetail | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [scoreInput, setScoreInput] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!sessionId) {
      setDetail(null);
      return;
    }
    setLoading(true);
    setError("");
    apiFetch<VivaSessionDetail>(`/api/viva/sessions/${sessionId}`)
      .then((res) => {
        setDetail(res);
        const initialScore = res.lecturer_final_score ?? res.overall_score ?? 0;
        setScoreInput(String(initialScore));
        setComment(res.lecturer_comment || "");
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.detail : "Không tải được chi tiết phiên thi.");
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  React.useEffect(() => {
    if (!sessionId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sessionId, onClose]);

  if (!sessionId) return null;

  const canReview =
    detail && (detail.status === "completed" || detail.status === "reviewed");

  const handleApprove = async (approved: boolean) => {
    if (!detail) return;
    const parsed = Number(scoreInput);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10) {
      setError("Điểm chốt cần nằm trong khoảng từ 0.0 đến 10.0.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const updated = await apiFetch<VivaSessionDetail>(
        `/api/viva/sessions/${detail.id}/review`,
        {
          method: "POST",
          body: JSON.stringify({
            lecturer_final_score: parsed,
            lecturer_comment: comment.trim(),
            lecturer_approved: approved,
          }),
        }
      );
      setDetail(updated);
      onReviewed(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không thể lưu kết quả duyệt.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45"
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết & Duyệt Proof Card"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Hậu kiểm & Duyệt Proof Card (45s)
            </p>
            <h2 className="mt-0.5 truncate text-lg font-bold text-ink-primary">
              {detail?.student_name || "Đang tải phiên thi..."}
            </h2>
            {detail && (
              <p className="text-xs text-ink-muted">
                {detail.student_code ? `${detail.student_code} · ` : ""}
                Hoàn tất: {formatDateVi(detail.completed_at)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ngăn kéo"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && <Alert tone="error">{error}</Alert>}

          {loading || !detail ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-200 bg-canvas p-3">
                  <p className="text-xs text-ink-muted">Điểm AI đề xuất</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums text-ink-primary">
                    {formatScore(detail.overall_score)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-canvas p-3">
                  <p className="text-xs text-ink-muted">Rủi ro gian lận</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums text-ink-primary">
                    {Math.round(detail.anti_cheat_risk_score)}/100
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-canvas p-3">
                  <p className="text-xs text-ink-muted">Trạng thái</p>
                  <div className="mt-1.5">
                    <Badge tone={detail.lecturer_approved ? "verified" : "warning"}>
                      {detail.lecturer_approved ? "Đã duyệt" : "Chờ duyệt"}
                    </Badge>
                  </div>
                </div>
              </div>

              {detail.anti_cheat_flags.length > 0 && (
                <Alert tone="warning" title="Cờ cảnh báo liêm chính ghi nhận">
                  <ul className="mt-1 space-y-1 text-xs">
                    {detail.anti_cheat_flags.map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{f.detail}</span>
                      </li>
                    ))}
                  </ul>
                </Alert>
              )}

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Chi tiết {detail.turns.length} lượt vấn đáp trích dẫn
                </h3>
                {detail.turns.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-200 bg-canvas p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-brand">
                        Câu {t.turn_index} · Trang {t.citation_page}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-ink-primary">
                        {formatScore(t.turn_score)} / 10
                      </span>
                    </div>
                    <p className="text-sm font-medium text-ink-primary">{t.question_text}</p>
                    <div className="rounded-lg border border-slate-200 bg-surface p-2.5 text-xs text-ink-primary">
                      {t.student_answer || "(Chưa trả lời)"}
                    </div>
                    {t.misconception_concept && (
                      <p className="text-xs text-warning">
                        <strong>Ngộ nhận phát hiện:</strong> {t.misconception_concept}
                      </p>
                    )}
                    {t.ai_feedback && (
                      <p className="text-xs text-ink-secondary">{t.ai_feedback}</p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Sticky 1-Click Review Footer */}
        {detail && (
          <div className="border-t border-slate-200 bg-canvas px-6 py-4 space-y-3">
            {!canReview ? (
              <Alert tone="info">
                Phiên này chưa hoàn tất nên chưa thể duyệt Proof Card.
              </Alert>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="finalScore" className="block text-xs font-medium text-ink-primary">
                      Điểm chốt (0–10)
                    </label>
                    <input
                      id="finalScore"
                      type="number"
                      step="0.1"
                      min={0}
                      max={10}
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="lecComment" className="block text-xs font-medium text-ink-primary">
                      Nhận xét giảng viên / HR
                    </label>
                    <input
                      id="lecComment"
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Hiểu rõ bản chất, đủ điều kiện xác nhận..."
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {detail.proof_card_code ? (
                    <Link
                      href={`/proof/${detail.proof_card_code}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                    >
                      Mở Chứng thư công khai
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span />
                  )}
                  <Button
                    variant="verified"
                    loading={saving}
                    onClick={() => void handleApprove(true)}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Duyệt Proof Card
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

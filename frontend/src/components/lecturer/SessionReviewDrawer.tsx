"use client";

import * as React from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { WARM_EASE, WARM_SPRING } from "@/components/motion";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  ShieldCheck,
  X,
} from "lucide-react";
import { Alert, Badge, Button, Skeleton } from "@/components/ui";
import { apiFetch, ApiError, formatDateVi, formatScore } from "@/lib/api";
import { cn } from "@/lib/cn";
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
        setError(
          err instanceof ApiError
            ? err.detail
            : "Không tải được chi tiết phiên thi."
        );
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  const canReview =
    detail && (detail.status === "completed" || detail.status === "reviewed");

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || saving) return;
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
            lecturer_approved: true,
          }),
        }
      );
      setDetail(updated);
      onReviewed(updated);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Không thể lưu kết quả duyệt."
      );
    } finally {
      setSaving(false);
    }
  };

  const isOpen = Boolean(sessionId);

  return (
    <DialogPrimitive.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <AnimatePresence>
        {isOpen && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: WARM_EASE }}
                className="fixed inset-0 z-40 bg-[#2c2a22]/30 backdrop-blur-[1px]"
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount>
              <m.div
                initial={{ x: "100%" }}
                animate={{ x: 0, transition: WARM_SPRING }}
                exit={{ x: "100%", transition: { duration: 0.2, ease: WARM_EASE } }}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[580px] flex-col border-l border-line bg-paper shadow-modal focus:outline-none"
              >
          <div className="relative shrink-0 border-b border-line px-5 py-5 sm:px-7">
            <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-moss">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              Duyệt Proof Card (45s)
            </span>
            <DialogPrimitive.Title className="pr-12 text-2xl font-bold tracking-tight text-ink">
              {detail?.student_name || "Đang tải phiên thi..."}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="mt-1 pr-10 text-sm text-ink-muted">
              {detail
                ? `${detail.student_code ? `${detail.student_code} · ` : ""}Hoàn tất: ${formatDateVi(detail.completed_at)}`
                : "Đang tải chi tiết lượt vấn đáp..."}
            </DialogPrimitive.Description>

            {detail && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone={detail.lecturer_approved ? "mint" : "peach"}>
                  {detail.lecturer_approved ? "Đã duyệt" : "Chờ duyệt"}
                </Badge>
                <Badge tone="sky">
                  Điểm AI: {formatScore(detail.overall_score)}/10
                </Badge>
              </div>
            )}

            <DialogPrimitive.Close
              disabled={saving}
              aria-label="Đóng ngăn duyệt"
              className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full text-ink-muted transition-colors hover:bg-canvas hover:text-ink cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
            {error && <Alert tone="error">{error}</Alert>}

            {loading || !detail ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-36 w-full" />
              </div>
            ) : (
              <>
                <section
                  className={cn(
                    "rounded-2xl p-4",
                    detail.anti_cheat_risk_score >= 50
                      ? "bg-rosewash text-rosewash-ink"
                      : "bg-canvas text-ink"
                  )}
                >
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <ShieldCheck className="h-4 w-4 text-moss" aria-hidden="true" />
                    Tín hiệu liêm chính
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    Rủi ro{" "}
                    <strong className="font-mono text-ink">
                      {Math.round(detail.anti_cheat_risk_score)}/100
                    </strong>{" "}
                    ·{" "}
                    {detail.anti_cheat_flags.length > 0
                      ? `${detail.anti_cheat_flags.length} cờ cảnh báo cần đối chiếu với câu trả lời.`
                      : "Không ghi nhận cờ cảnh báo bất thường."}
                  </p>
                  {detail.anti_cheat_flags.length > 0 && (
                    <ul className="mt-2 space-y-1 text-xs">
                      {detail.anti_cheat_flags.map((f, i) => (
                        <li key={i}>• {f.detail}</li>
                      ))}
                    </ul>
                  )}
                </section>

                <section aria-label="Lượt hỏi đáp">
                  <h3 className="mb-2.5 text-sm font-bold text-ink">
                    {detail.turns.length} lượt hỏi–đáp và trích dẫn
                  </h3>
                  <div className="space-y-2">
                    {detail.turns.map((t, idx) => (
                      <details
                        key={t.id}
                        open={idx === 0 ? true : undefined}
                        className="group rounded-2xl border border-line bg-white/70 px-4"
                      >
                        <summary className="flex min-h-[44px] cursor-pointer list-none items-start gap-2.5 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                          <span className="shrink-0 font-mono text-xs text-moss">
                            0{t.turn_index}
                          </span>
                          <span className="flex-1 leading-snug">
                            {t.question_text}
                          </span>
                          <span className="shrink-0 font-mono text-xs text-moss">
                            {formatScore(t.turn_score)}/10
                          </span>
                          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="space-y-2.5 border-t border-line py-3 text-sm">
                          <blockquote className="rounded-xl bg-canvas px-3.5 py-2 text-xs leading-relaxed text-moss">
                            <strong className="font-mono">
                              [Trang {t.citation_page}]
                            </strong>{" "}
                            “{t.citation_quote}”
                          </blockquote>
                          <p className="leading-relaxed text-ink">
                            <strong className="text-xs text-ink-muted">
                              Trả lời:{" "}
                            </strong>
                            {t.student_answer || "(Chưa trả lời)"}
                          </p>
                          {t.misconception_concept && (
                            <p className="rounded-xl bg-apricot px-3 py-2 text-xs text-apricot-ink">
                              <strong>Ngộ nhận phát hiện:</strong>{" "}
                              {t.misconception_concept}
                            </p>
                          )}
                          {t.ai_feedback && (
                            <p className="text-xs leading-relaxed text-ink-muted">
                              {t.ai_feedback}
                            </p>
                          )}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          {detail && (
            <footer className="shrink-0 border-t border-line bg-paper px-5 py-4 sm:px-7">
              {!canReview ? (
                <Alert tone="info">
                  Phiên này chưa hoàn tất nên chưa thể duyệt Proof Card.
                </Alert>
              ) : (
                <form
                  onSubmit={(e) => void handleApprove(e)}
                  className="space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                    <div>
                      <label
                        htmlFor="finalScore"
                        className="block text-xs font-semibold text-ink"
                      >
                        Điểm chốt (0–10)
                      </label>
                      <input
                        id="finalScore"
                        type="number"
                        step="0.1"
                        min={0}
                        max={10}
                        required
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-line bg-white px-3 font-mono text-sm text-ink focus:border-moss focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="lecComment"
                        className="block text-xs font-semibold text-ink"
                      >
                        Nhận xét giảng viên / HR
                      </label>
                      <input
                        id="lecComment"
                        type="text"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Hiểu rõ bản chất, đủ điều kiện xác nhận..."
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {detail.proof_card_code ? (
                      <Link
                        href={`/proof/${detail.proof_card_code}`}
                        className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-moss hover:underline"
                      >
                        Mở Chứng thư công khai
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span />
                    )}
                    <Button type="submit" variant="primary" loading={saving}>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      {saving ? "Đang duyệt..." : "Duyệt Proof Card"}
                    </Button>
                  </div>
                </form>
              )}
            </footer>
          )}
              </m.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Copy,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Check,
} from "lucide-react";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { apiFetch, ApiError, formatDateVi, formatScore } from "@/lib/api";
import type { DiagnosisLabel, PublicProofCard } from "@/types";

const DIAGNOSIS_META: Record<
  DiagnosisLabel,
  { label: string; tone: "verified" | "warning" | "danger" }
> = {
  genuine_mastery: {
    label: "Làm chủ Kiến thức Thật",
    tone: "verified",
  },
  cognitive_misconception: {
    label: "Tự làm — Có Ngộ nhận Tư duy",
    tone: "warning",
  },
  surface_ai_copy: {
    label: "Cảnh báo Sao chép AI Rỗng",
    tone: "danger",
  },
};

const INTEGRITY_META = {
  high: { label: "Liêm chính cao (Rủi ro thấp)", tone: "verified" as const },
  medium: { label: "Cần lưu ý (Rủi ro trung bình)", tone: "warning" as const },
  flagged: { label: "Có cờ cảnh báo — Đề nghị hậu kiểm", tone: "danger" as const },
};

export default function PublicProofCardPage() {
  const params = useParams<{ code?: string }>();
  const code = String(params?.code || "").trim();

  const [proof, setProof] = React.useState<PublicProofCard | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!code) {
      setError("Mã Chứng thư không hợp lệ.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    apiFetch<PublicProofCard>(`/api/viva/proof/${encodeURIComponent(code)}`)
      .then((res) => setProof(res))
      .catch((err) => {
        setError(
          err instanceof ApiError
            ? err.detail
            : "Không thể tra cứu Chứng thư vào lúc này."
        );
      })
      .finally(() => setLoading(false));
  }, [code]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const finalScore = proof?.lecturer_final_score ?? proof?.overall_score;
  const diag = proof?.diagnosis_label ? DIAGNOSIS_META[proof.diagnosis_label] : null;
  const integrity = proof ? INTEGRITY_META[proof.integrity_level] : null;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-surface no-print">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Trang chủ & Tra cứu khác
          </Link>
          {proof && (
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => void handleCopyLink()}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-verified" aria-hidden="true" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Sao chép liên kết
                  </>
                )}
              </Button>
              <Button variant="primary" size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                In chứng thư
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {loading ? (
          <Card padding="lg" className="space-y-4">
            <Skeleton className="h-7 w-64" />
            <Skeleton className="h-5 w-48" />
            <div className="grid gap-4 sm:grid-cols-2 pt-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
            <Skeleton className="h-32 w-full" />
          </Card>
        ) : error || !proof ? (
          <EmptyState
            icon={<AlertTriangle className="h-5 w-5 text-danger" />}
            title="Không tìm thấy Chứng thư Năng lực"
            description={
              error ||
              "Kiểm tra lại từng ký tự trong mã Chứng thư hoặc quay về trang chủ để tra cứu mã khác."
            }
            action={
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
              >
                Quay về tra cứu
              </Link>
            }
          />
        ) : (
          <article className="rounded-2xl border border-slate-300 bg-surface p-6 shadow-sm sm:p-10">
            {/* Certificate Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
              <div>
                <div className="inline-flex items-center gap-2 text-brand">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    VivaVerify AI · Chứng thư Xác thực Năng lực Thật
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold text-ink-primary sm:text-3xl">
                  {proof.student_name}
                </h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  {proof.organization_name}
                  {proof.student_code ? ` · Mã SV/UV: ${proof.student_code}` : ""}
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <span className="rounded-lg border border-slate-200 bg-canvas px-3 py-1.5 font-mono text-sm font-semibold text-ink-primary">
                  {proof.proof_card_code}
                </span>
                {proof.lecturer_approved ? (
                  <Badge tone="verified">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Đã được Giảng viên / HR duyệt
                  </Badge>
                ) : (
                  <Badge tone="warning">Chờ Giảng viên / HR xác nhận cuối</Badge>
                )}
                <span className="text-xs text-ink-muted">
                  Hoàn tất: {formatDateVi(proof.completed_at)}
                </span>
              </div>
            </div>

            {/* Key Assessment Metrics */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-canvas p-4">
                <p className="text-xs font-medium text-ink-muted">Điểm xác thực</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-ink-primary">
                  {formatScore(finalScore)}
                  <span className="text-base font-normal text-ink-muted"> / 10</span>
                </p>
                {proof.lecturer_final_score !== null &&
                  proof.lecturer_final_score !== undefined && (
                    <p className="mt-1 text-xs text-verified">
                      Điểm chốt bởi Giảng viên (AI đề xuất: {formatScore(proof.overall_score)})
                    </p>
                  )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-canvas p-4">
                <p className="text-xs font-medium text-ink-muted">Chẩn đoán tư duy</p>
                <div className="mt-2">
                  {diag ? (
                    <Badge tone={diag.tone}>{diag.label}</Badge>
                  ) : (
                    <Badge tone="neutral">Đang tổng hợp</Badge>
                  )}
                </div>
                <p className="mt-2 text-xs text-ink-secondary">
                  Chế độ: {proof.mode === "verified" ? "Verified Viva" : "Mock Viva"} ·{" "}
                  {proof.turns_count} lượt hỏi
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-canvas p-4">
                <p className="text-xs font-medium text-ink-muted">Trạng thái liêm chính</p>
                <div className="mt-2">
                  {integrity && <Badge tone={integrity.tone}>{integrity.label}</Badge>}
                </div>
                <p className="mt-2 text-xs text-ink-secondary">
                  Camera & Đồng thuận NĐ 13: {proof.ekyc_verified ? "Đã xác nhận" : "Ghi nhận cơ bản"}
                </p>
              </div>
            </div>

            {/* Course & Summary */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-canvas p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Award className="h-4 w-4 text-brand" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold text-brand">
                  {proof.course_code}
                </span>
                <span className="text-sm font-semibold text-ink-primary">
                  {proof.assignment_title}
                </span>
              </div>
              {proof.summary_text && (
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {proof.summary_text}
                </p>
              )}
              {proof.lecturer_comment && (
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Nhận xét của Giảng viên / Hội đồng
                  </p>
                  <p className="mt-1 text-sm text-ink-primary">{proof.lecturer_comment}</p>
                </div>
              )}
            </div>

            {/* Rubric Breakdown */}
            {proof.rubric_scores.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
                  Chi tiết điểm theo tiêu chí Rubric
                </h2>
                <div className="mt-3 space-y-3">
                  {proof.rubric_scores.map((r, idx) => (
                    <div
                      key={`${r.criterion}-${idx}`}
                      className="rounded-lg border border-slate-200 bg-surface p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-ink-primary">
                          {r.criterion}{" "}
                          <span className="text-xs text-ink-muted">({r.weight}%)</span>
                        </p>
                        <span className="font-mono text-sm font-semibold tabular-nums text-ink-primary">
                          {formatScore(r.score)} / 10
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand"
                          style={{ width: `${Math.min(100, Math.max(0, r.score * 10))}%` }}
                        />
                      </div>
                      {r.evidence && (
                        <p className="mt-2 text-xs text-ink-secondary">{r.evidence}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <footer className="mt-8 border-t border-slate-200 pt-4 text-xs text-ink-muted">
              Chứng thư này được cấp bởi hệ thống VivaVerify AI. Theo Nghị định 13/2023/NĐ-CP,
              trang công khai chỉ hiển thị kết quả xác thực năng lực và không công khai nội dung bài nộp thô hay thông tin liên hệ cá nhân.
            </footer>
          </article>
        )}
      </main>
    </div>
  );
}

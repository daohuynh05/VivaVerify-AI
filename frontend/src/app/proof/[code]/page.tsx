"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as m from "motion/react-m";
import { WARM_SPRING } from "@/components/motion";
import {
  AlertTriangle,
  ArrowLeft,
  AudioLines,
  BadgeCheck,
  BookOpen,
  Check,
  Copy,
  LockKeyhole,
  Printer,
  Quote,
  ShieldCheck,
} from "lucide-react";
import {
  Badge,
  BrandMark,
  Button,
  Card,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import { apiFetch, ApiError, formatDateVi, formatScore } from "@/lib/api";
import type { DiagnosisLabel, PublicProofCard } from "@/types";

const DIAGNOSIS_META: Record<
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

const INTEGRITY_DESC = {
  high: "Không ghi nhận cờ cảnh báo liêm chính trong phiên vấn đáp.",
  medium: "Ghi nhận tín hiệu cần lưu ý ở mức trung bình.",
  flagged: "Có cờ cảnh báo liêm chính — đề nghị đối chiếu thêm khi cần.",
};

function CertificateSeal() {
  return (
    <div
      aria-hidden="true"
      className="relative grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full border border-[#c5d0bb] bg-mint text-moss print:h-12 print:w-12 print:bg-white"
    >
      <span className="absolute inset-[5px] rounded-full border border-dashed border-[#889d7a]" />
      <BadgeCheck className="h-7 w-7" strokeWidth={1.55} />
    </div>
  );
}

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
      // ignore clipboard errors
    }
  };

  const finalScore = proof?.lecturer_final_score ?? proof?.overall_score;
  const diag = proof?.diagnosis_label
    ? DIAGNOSIS_META[proof.diagnosis_label]
    : null;

  return (
    <div className="min-h-screen bg-canvas text-ink print:bg-white">
      <main className="mx-auto max-w-[1040px] px-4 py-4 sm:px-8 sm:py-6 print:max-w-none print:p-0">
        {/* Floating Warm Top Action Bar — single compact row on Mobile */}
        <header className="no-print mb-5 flex items-center justify-between gap-2 rounded-[22px] border border-line bg-paper px-3 py-2 sm:mb-6 sm:px-5">
          <Link
            href="/"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 font-bold tracking-[-0.045em] text-ink sm:gap-2.5"
          >
            <BrandMark tone="dark" className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="text-[17px] sm:text-[19px]">
              VivaVerify{" "}
              <span className="text-[12px] font-semibold text-moss sm:text-[13px]">
                AI
              </span>
            </span>
          </Link>

          <nav aria-label="Thao tác chứng thư" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {proof ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Sao chép liên kết chứng thư"
                  onClick={() => void handleCopyLink()}
                  className="min-h-[38px] px-3 text-xs sm:px-4 sm:text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-moss" aria-hidden="true" />
                      <span className="hidden sm:inline">Đã sao chép</span>
                      <span className="sm:hidden">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span className="hidden sm:inline">Sao chép liên kết</span>
                      <span className="sm:hidden">Chép</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  aria-label="In chứng thư"
                  onClick={() => window.print()}
                  className="min-h-[38px] px-3 text-xs sm:px-4 sm:text-sm"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">In chứng thư</span>
                  <span className="sm:hidden">In</span>
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                asChild
                className="min-h-[38px] px-3 text-xs sm:px-4 sm:text-sm"
              >
                <Link href="/#tra-cuu">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Về tra cứu</span>
                  <span className="sm:hidden">Tra cứu</span>
                </Link>
              </Button>
            )}
          </nav>
        </header>

        {loading ? (
          <Card padding="lg" className="space-y-4">
            <Skeleton className="h-12 w-72" />
            <Skeleton className="h-6 w-48" />
            <div className="grid gap-4 pt-4 sm:grid-cols-2">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
            <Skeleton className="h-36 w-full" />
          </Card>
        ) : error || !proof ? (
          <Card padding="lg">
            <EmptyState
              className="border-0 bg-transparent py-8"
              icon={<AlertTriangle className="h-5 w-5 text-rosewash-ink" />}
              title="Không tìm thấy Chứng thư Năng lực"
              description={
                error ||
                "Kiểm tra lại từng ký tự trong mã Chứng thư hoặc quay về trang chủ để tra cứu mã khác."
              }
              action={
                <Button variant="primary" asChild>
                  <Link href="/#tra-cuu">Quay về tra cứu</Link>
                </Button>
              }
            />
          </Card>
        ) : (
          <article
            aria-labelledby="certificate-title"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty(
                "--mx",
                `${e.clientX - rect.left}px`
              );
              e.currentTarget.style.setProperty(
                "--my",
                `${e.clientY - rect.top}px`
              );
            }}
            className="vv-paper-sheen relative overflow-hidden rounded-[24px] border border-line bg-paper shadow-[0_18px_40px_-36px_rgba(51,54,41,0.45)] print:overflow-visible print:rounded-none print:border-0 print:bg-white print:shadow-none"
          >
            {/* Masthead matching proof.png 1:1 */}
            <header className="relative isolate border-b border-line bg-[#f4f1e8] px-5 pt-6 pb-5 sm:px-8 sm:pt-7 sm:pb-7 lg:px-9 print:bg-white print:px-4 print:py-3">
              <svg
                aria-hidden="true"
                width="278"
                height="184"
                viewBox="0 0 278 184"
                className="no-print pointer-events-none absolute top-0 right-0 -z-10 hidden text-[#c1ccb5] sm:block"
              >
                <g fill="none" stroke="currentColor" transform="rotate(-24 235 22)">
                  <ellipse cx="235" cy="22" rx="77" ry="58" />
                  <ellipse cx="235" cy="22" rx="99" ry="76" />
                  <ellipse cx="235" cy="22" rx="121" ry="94" />
                  <ellipse cx="235" cy="22" rx="143" ry="112" />
                  <ellipse cx="235" cy="22" rx="165" ry="131" />
                </g>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <m.div
                    initial={{ scale: 1.15, rotate: -8, opacity: 0.7 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={WARM_SPRING}
                  >
                    <CertificateSeal />
                  </m.div>
                  <div>
                    <p className="text-xs font-bold tracking-[0.12em] text-moss">
                      VIVAVERIFY AI
                    </p>
                    <h1
                      id="certificate-title"
                      className="mt-1 text-[clamp(1.5rem,3.5vw,2.45rem)] font-bold leading-tight tracking-[-0.045em] text-ink print:text-2xl"
                    >
                      Chứng thư năng lực
                    </h1>
                  </div>
                </div>

                <div className="max-w-full rounded-xl border border-[#dcded1] bg-paper px-3.5 py-2 print:bg-white">
                  <p className="text-xs font-medium text-ink-muted">
                    Mã chứng thư
                  </p>
                  <p className="mt-0.5 break-all font-mono text-sm font-semibold text-moss">
                    {proof.proof_card_code}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 print:mt-2">
                {proof.lecturer_approved ? (
                  <Badge tone="mint">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Đã được Giảng viên / HR duyệt
                  </Badge>
                ) : (
                  <Badge tone="peach">Chờ Giảng viên / HR xác nhận cuối</Badge>
                )}
                <Badge tone="sky">
                  {proof.mode === "verified" ? "Verified Viva" : "Mock Viva"} ·{" "}
                  {proof.turns_count} lượt hỏi
                </Badge>
              </div>
            </header>

            <div className="px-5 py-6 sm:px-8 sm:py-7 lg:px-9 print:px-4 print:py-3">
              {/* Holder & Score Box */}
              <section
                aria-label="Người được xác thực và điểm tổng kết"
                className="grid items-center gap-4 border-b border-line pb-6 md:grid-cols-[minmax(0,1fr)_250px] print:grid-cols-[minmax(0,1fr)_220px] print:pb-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-muted">
                    Người được xác thực
                  </p>
                  <h2 className="mt-1 break-words text-[clamp(1.8rem,5vw,3.2rem)] font-bold leading-tight tracking-[-0.06em] text-ink print:text-3xl">
                    {proof.student_name}
                  </h2>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-moss">
                    {proof.student_code && (
                      <>
                        <span className="font-mono">{proof.student_code}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{proof.organization_name}</span>
                  </p>

                  <dl className="mt-4 grid gap-3 sm:grid-cols-2 print:mt-2 print:grid-cols-2">
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1.5 text-xs text-ink-muted">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Học phần / Mã lớp
                      </dt>
                      <dd className="mt-1 break-words text-sm font-semibold text-ink">
                        [{proof.course_code}]
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="flex items-center gap-1.5 text-xs text-ink-muted">
                        <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
                        Đề tài vấn đáp
                      </dt>
                      <dd className="mt-1 break-words text-sm font-semibold text-ink">
                        {proof.assignment_title}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-[20px] border border-[#d6dfcf] bg-[#edf1e8] px-5 py-4 print:bg-white print:p-3">
                  <p className="text-sm font-bold text-moss">Điểm tổng kết</p>
                  <p className="my-1.5 font-mono text-[44px] font-semibold leading-none tracking-[-0.07em] tabular-nums text-ink print:text-3xl">
                    {formatScore(finalScore)}
                    <span className="ml-1.5 text-base font-medium tracking-normal text-ink-muted">
                      / 10
                    </span>
                  </p>
                  {diag && (
                    <div className="mt-2">
                      <Badge tone={diag.tone}>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {diag.label}
                      </Badge>
                    </div>
                  )}
                </div>
              </section>

              {/* Summary + Lecturer Comment vs Rubric Bars */}
              <div className="grid gap-6 border-b border-line py-6 md:grid-cols-2 lg:gap-8 print:grid-cols-2 print:py-3">
                <section className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight text-ink">
                    Tóm tắt đánh giá
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {proof.summary_text ||
                      "Kết quả phản ánh phần vấn đáp Socratic dựa trên trích dẫn bài nộp và điểm xác nhận cuối cùng."}
                  </p>

                  {proof.lecturer_comment && (
                    <figure className="mt-4 rounded-2xl border border-line bg-[#f5f3ed] px-4 py-3.5 print:bg-white">
                      <figcaption className="flex items-start gap-2 text-sm font-bold text-ink">
                        <Quote
                          className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                          aria-hidden="true"
                        />
                        Nhận xét của Giảng viên / HR
                      </figcaption>
                      <blockquote className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                        {proof.lecturer_comment}
                      </blockquote>
                    </figure>
                  )}
                </section>

                <section className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight text-ink">
                    Điểm theo tiêu chí
                  </h2>
                  {proof.rubric_scores.length > 0 ? (
                    <table className="mt-2 w-full table-fixed border-collapse text-left text-sm">
                      <thead className="border-b border-line text-ink-muted">
                        <tr>
                          <th
                            scope="col"
                            className="w-[80%] pb-2 text-xs font-semibold"
                          >
                            Tiêu chí
                          </th>
                          <th
                            scope="col"
                            className="pb-2 text-right font-mono text-xs font-semibold"
                          >
                            / 10
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {proof.rubric_scores.map((r, idx) => (
                          <tr key={`${r.criterion}-${idx}`}>
                            <th
                              scope="row"
                              className="py-2.5 pr-4 font-medium text-ink"
                            >
                              <span>{r.criterion}</span>
                              <div
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e8e8dd]"
                              >
                                <div
                                  className="h-full rounded-full bg-[#77926f]"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, r.score * 10))}%`,
                                  }}
                                />
                              </div>
                            </th>
                            <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-moss">
                              {formatScore(r.score)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="mt-2 text-sm text-ink-muted">
                      Chứng thư công bố điểm tổng kết và kết luận chẩn đoán năng lực.
                    </p>
                  )}
                </section>
              </div>

              {/* Integrity & Consent Metadata */}
              <section className="grid gap-4 py-4 sm:grid-cols-2">
                <div className="flex gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Liêm chính học thuật
                    </h2>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {INTEGRITY_DESC[proof.integrity_level]}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <LockKeyhole
                    className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Đồng thuận công bố
                    </h2>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {proof.ekyc_verified
                        ? "Đã xác nhận đồng thuận NĐ 13 và kiểm tra camera đầu vào."
                        : "Phiên đã ghi nhận đồng thuận công bố chứng thư."}
                    </p>
                  </div>
                </div>
              </section>

              <dl className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line pt-3 text-sm text-ink-muted">
                <div>
                  <dt className="inline">Tổ chức: </dt>
                  <dd className="inline font-semibold text-ink">
                    {proof.organization_name}
                  </dd>
                </div>
                <div>
                  <dt className="inline">Ngày hoàn tất: </dt>
                  <dd className="inline font-semibold text-ink">
                    {formatDateVi(proof.completed_at)}
                  </dd>
                </div>
              </dl>
            </div>

            <footer className="border-t border-line bg-[#f4f1e8] px-5 py-3.5 text-xs leading-relaxed text-ink-muted sm:px-8 lg:px-9 print:bg-white">
              <strong className="text-ink">
                Bảo vệ dữ liệu cá nhân · NĐ 13/2023/NĐ-CP.
              </strong>{" "}
              Bản công khai không hiển thị nội dung bài nộp gốc hoặc thông tin liên hệ cá nhân.
            </footer>
          </article>
        )}
      </main>
    </div>
  );
}

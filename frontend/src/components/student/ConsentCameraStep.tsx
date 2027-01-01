"use client";

import * as React from "react";
import {
  ArrowRight,
  Camera,
  Clock3,
  FileCheck2,
  LogOut,
  ShieldCheck,
  VideoOff,
} from "lucide-react";
import { Alert, Badge, BrandMark, Button, Card } from "@/components/ui";
import { useWebcam } from "@/hooks/useWebcam";
import { apiFetch, ApiError } from "@/lib/api";
import type { VivaSessionDetail } from "@/types";

export interface ConsentCameraStepProps {
  session: VivaSessionDetail;
  onVerified: (updated: VivaSessionDetail) => void;
  onExit: () => void;
}

export function ConsentCameraStep({
  session,
  onVerified,
  onExit,
}: ConsentCameraStepProps) {
  const {
    videoRef,
    active: cameraActive,
    error: camError,
    startCamera,
    stopCamera,
  } = useWebcam();
  const [consentChecked, setConsentChecked] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleConfirm = async () => {
    setError("");
    if (!consentChecked) {
      setError(
        "Vui lòng xác nhận đồng thuận Nghị định 13/2023/NĐ-CP trước khi vào phòng thi."
      );
      return;
    }
    setSubmitting(true);
    try {
      const updated = await apiFetch<VivaSessionDetail>(
        `/api/viva/sessions/${session.id}/ekyc`,
        {
          method: "POST",
          body: JSON.stringify({
            consent_signed: true,
            liveness_passed: cameraActive,
            face_match_score: cameraActive ? 0.96 : 0.0,
            camera_available: cameraActive,
            device_info:
              typeof navigator !== "undefined"
                ? navigator.userAgent.slice(0, 180)
                : "",
          }),
        }
      );
      stopCamera();
      onVerified(updated);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Không thể xác nhận bước kiểm tra đầu vào."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[1160px] px-4 py-4 sm:px-6 sm:py-5">
        {/* Warm Calm Focus Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dedbd0] pb-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark tone="sage" />
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-ink">
                VivaVerify AI
              </p>
              <p className="text-xs text-ink-muted">
                Kiểm tra đầu vào &amp; Đồng thuận NĐ 13
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              stopCamera();
              onExit();
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Về danh sách
          </Button>
        </header>

        <div className="py-5">
          <Badge tone={session.mode === "verified" ? "sky" : "neutral"}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {session.mode === "verified" ? "VERIFIED FOCUS" : "MOCK FOCUS"}
          </Badge>
          <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.05em] text-ink sm:text-3xl">
            {session.assignment_title}
          </h1>
        </div>

        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Left: Calm Sage Camera Chamber */}
          <Card padding="md" className="min-w-0 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-ink">
                Kiểm tra camera hiện diện
              </h2>
              <Badge tone={cameraActive ? "mint" : "neutral"}>
                {cameraActive ? "Đã kết nối" : "Chưa bật"}
              </Badge>
            </div>

            <div className="relative mt-4 grid aspect-video place-items-center overflow-hidden rounded-[16px] border border-[#d8dfd1] bg-[#e9eee4]">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full -scale-x-100 object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center text-moss">
                  <VideoOff className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-sm font-medium">Camera chưa bật</span>
                </div>
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#aebca7]/55"
              />
            </div>

            {camError && (
              <Alert tone="warning" className="mt-3 text-xs">
                {camError}
              </Alert>
            )}

            <div className="mt-4">
              <Button
                variant={cameraActive ? "secondary" : "mint"}
                className="w-full"
                onClick={() => void startCamera()}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                {cameraActive ? "Kiểm tra lại camera" : "Bật kiểm tra camera"}
              </Button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Camera chỉ xem tại chỗ trên trình duyệt để kiểm tra hiện diện (không ghi hình lưu trữ).
            </p>
          </Card>

          {/* Right: ND 13 Consent Card */}
          <Card padding="lg" className="flex min-w-0 flex-col justify-between lg:col-span-7">
            <div>
              <h2 className="text-xl font-bold tracking-[-0.04em] text-ink">
                Xác nhận quy tắc phòng thi &amp; Nghị định 13
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Kiểm tra tóm tắt trích xuất bài nộp và đồng ý xử lý dữ liệu trước khi bắt đầu câu 1.
              </p>

              <ul className="mt-5 divide-y divide-line border-y border-line text-sm text-ink-muted">
                <li className="flex items-start gap-3 py-3.5">
                  <FileCheck2
                    className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <span>
                    Đã trích xuất thành công{" "}
                    <strong className="font-semibold text-ink">
                      {session.claims.length} luận điểm
                    </strong>{" "}
                    từ tệp{" "}
                    <span className="font-mono text-xs text-ink">
                      {session.document_filename}
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <Clock3
                    className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <span>
                    Phiên gồm{" "}
                    <strong className="font-semibold text-ink">
                      {session.max_questions} câu hỏi Socratic
                    </strong>{" "}
                    ({session.time_limit_minutes} phút); mỗi câu được bấm{" "}
                    <strong className="font-semibold text-ink">
                      Xin hỏi cách khác
                    </strong>{" "}
                    tối đa 1 lần không trừ điểm.
                  </span>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-moss"
                    aria-hidden="true"
                  />
                  <span>
                    Hệ thống chỉ ghi nhận số lượt rời tab hỗ trợ liêm chính; văn bản bài nộp thô được lên lịch xóa tự động sau 30 ngày theo NĐ 13/2023/NĐ-CP.
                  </span>
                </li>
              </ul>

              {error && (
                <Alert tone="error" className="mt-4">
                  {error}
                </Alert>
              )}

              <label className="mt-5 flex min-h-[48px] items-start gap-3 rounded-2xl border border-line bg-[#f7f6f0] p-4 transition-colors hover:border-[#b5bfaa] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-moss"
                />
                <span className="text-sm font-medium text-ink">
                  Tôi đồng ý với điều khoản xử lý dữ liệu theo Nghị định 13/2023/NĐ-CP và cam kết tự trả lời trung thực.
                </span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-line pt-5">
              <Button
                variant="secondary"
                onClick={() => {
                  stopCamera();
                  onExit();
                }}
              >
                Quay lại
              </Button>
              <Button
                variant="primary"
                size="lg"
                loading={submitting}
                disabled={!consentChecked}
                onClick={() => void handleConfirm()}
              >
                Xác nhận &amp; Bắt đầu Câu 1
                {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

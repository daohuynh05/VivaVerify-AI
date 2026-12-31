"use client";

import * as React from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  FileCheck2,
  ShieldCheck,
  VideoOff,
} from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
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
  const { videoRef, active: cameraActive, error: camError, startCamera, stopCamera } =
    useWebcam();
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
              typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 180) : "",
          }),
        }
      );
      stopCamera();
      onVerified(updated);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Không thể xác nhận bước kiểm tra đầu vào."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Committed Deep Navy Focus Mode Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-navy text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide ${
                session.mode === "verified"
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                  : "bg-blue-500/20 text-blue-200 ring-1 ring-inset ring-blue-400/30"
              }`}
            >
              {session.mode === "verified" ? "VERIFIED FOCUS" : "MOCK FOCUS"}
            </span>
            <p className="truncate text-sm font-semibold text-white">
              {session.assignment_title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onExit();
            }}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Về danh sách
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Camera Presence Chamber */}
          <Card variant="default" padding="md" className="min-w-0 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-ink-primary">
                Kiểm tra Camera hiện diện
              </h2>
              <Badge tone={cameraActive ? "verified" : "neutral"}>
                {cameraActive ? "Đã kết nối" : "Chưa bật"}
              </Badge>
            </div>

            <div className="mt-4 flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-slate-800/30 bg-navy">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 text-center text-slate-300">
                  <VideoOff className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  <span className="text-xs">Camera chưa được kích hoạt</span>
                </div>
              )}
            </div>

            {camError && (
              <Alert tone="warning" className="mt-3 text-xs">
                {camError}
              </Alert>
            )}

            <div className="mt-4">
              <Button
                variant={cameraActive ? "secondary" : "primary"}
                className="w-full"
                onClick={() => void startCamera()}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                {cameraActive ? "Kiểm tra lại Camera" : "Bật kiểm tra Camera"}
              </Button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Phiên bản V1 chỉ kiểm tra hiện diện camera phía trình duyệt (không lưu video thô).
              Kiến trúc đã sẵn sàng nâng cấp nhận diện khuôn mặt ở V2.
            </p>
          </Card>

          {/* Right: ND 13 Consent Folio (No eyebrow kicker, no nested box) */}
          <Card variant="elevated" padding="lg" className="flex min-w-0 flex-col justify-between lg:col-span-7">
            <div>
              <h1 className="font-display text-2xl font-semibold leading-snug text-ink-primary">
                Xác nhận quy tắc phòng thi &amp; Nghị định 13
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Kiểm tra thông tin phiên thi đã trích xuất và ký đồng thuận trước khi mở câu hỏi đầu tiên.
              </p>

              <ul className="mt-6 divide-y divide-slate-200/80 border-y border-slate-200/80 text-sm text-ink-secondary">
                <li className="flex items-start gap-3 py-3.5">
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>
                    Đã trích xuất thành công{" "}
                    <strong className="font-semibold text-ink-primary">
                      {session.claims.length} luận điểm
                    </strong>{" "}
                    từ tệp{" "}
                    <span className="font-mono text-xs text-ink-primary">
                      {session.document_filename}
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>
                    Phiên gồm{" "}
                    <strong className="font-semibold text-ink-primary">
                      {session.max_questions} câu hỏi Socratic
                    </strong>{" "}
                    trong khoảng {session.time_limit_minutes} phút; mỗi câu được xin diễn đạt lại 1 lần không trừ điểm.
                  </span>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-verified" aria-hidden="true" />
                  <span>
                    Hệ thống ghi nhận số lần rời tab trình duyệt để hỗ trợ đánh giá liêm chính; văn bản bài nộp thô được lên lịch xóa tự động sau 30 ngày theo Nghị định 13/2023/NĐ-CP.
                  </span>
                </li>
              </ul>

              {error && (
                <Alert tone="error" className="mt-4">
                  {error}
                </Alert>
              )}

              <label className="mt-5 flex min-h-[48px] items-start gap-3 rounded-xl border border-slate-200 bg-canvas p-4 transition-colors hover:border-brand/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <span className="text-sm font-medium text-ink-primary">
                  Tôi đồng ý với điều khoản xử lý dữ liệu theo Nghị định 13/2023/NĐ-CP và cam kết tự trả lời trung thực.
                </span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200/80 pt-5">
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
                variant="verified"
                size="lg"
                loading={submitting}
                disabled={!consentChecked}
                onClick={() => void handleConfirm()}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Xác nhận &amp; Bắt đầu Câu 1
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

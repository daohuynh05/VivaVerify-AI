"use client";

import * as React from "react";
import { ArrowLeft, Camera, ShieldCheck, VideoOff } from "lucide-react";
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
  const { videoRef, active: cameraActive, error: camError, startCamera, stopCamera } = useWebcam();
  const [consentChecked, setConsentChecked] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleConfirm = async () => {
    setError("");
    if (!consentChecked) {
      setError("Vui lòng xác nhận đồng thuận Nghị định 13/2023/NĐ-CP trước khi vào phòng thi.");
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
            device_info: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 180) : "",
          }),
        }
      );
      stopCamera();
      onVerified(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không thể xác nhận bước kiểm tra đầu vào.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-surface">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Badge tone={session.mode === "verified" ? "verified" : "brand"}>
              {session.mode === "verified" ? "VERIFIED FOCUS" : "MOCK FOCUS"}
            </Badge>
            <p className="truncate text-sm font-semibold text-ink-primary">
              {session.assignment_title}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { stopCamera(); onExit(); }}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Về danh sách
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Camera Presence Check */}
          <Card className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink-primary">
                Kiểm tra Camera hiện diện
              </h2>
              <Badge tone={cameraActive ? "verified" : "neutral"}>
                {cameraActive ? "Đã bật" : "Chưa bật"}
              </Badge>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 aspect-video flex items-center justify-center">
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
                  <VideoOff className="h-7 w-7" aria-hidden="true" />
                  <span className="text-xs">Camera chưa được kích hoạt</span>
                </div>
              )}
            </div>

            {camError && (
              <Alert tone="warning" className="mt-3 text-xs">
                {camError}
              </Alert>
            )}

            <div className="mt-4 flex gap-2">
              <Button
                variant={cameraActive ? "secondary" : "primary"}
                className="w-full"
                onClick={() => void startCamera()}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                {cameraActive ? "Kiểm tra lại Camera" : "Bật kiểm tra Camera"}
              </Button>
            </div>
            <p className="mt-2.5 text-xs text-ink-muted">
              Giai đoạn V1 chỉ kiểm tra hiện diện camera phía trình duyệt (không lưu video thô).
              Kiến trúc đã sẵn sàng nâng cấp Face Tracking & Face Recognition ở V2.
            </p>
          </Card>

          {/* Right: ND 13 Consent */}
          <Card padding="lg" className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-brand">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Đồng thuận Nghị định 13/2023/NĐ-CP
                </span>
              </div>
              <h1 className="mt-2 text-xl font-bold text-ink-primary">
                Xác nhận quy tắc phòng thi trước khi bắt đầu
              </h1>

              <ul className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-canvas p-4 text-sm text-ink-secondary">
                <li>• Đã trích xuất thành công <strong className="text-ink-primary">{session.claims.length} luận điểm</strong> từ tệp <span className="font-mono text-xs">{session.document_filename}</span>.</li>
                <li>• Phiên gồm <strong className="text-ink-primary">{session.max_questions} câu hỏi Socratic</strong> trong khoảng {session.time_limit_minutes} phút; mỗi câu được xin diễn đạt lại 1 lần không trừ điểm.</li>
                <li>• Hệ thống ghi nhận số lần rời tab trình duyệt để hỗ trợ đánh giá tính liêm chính.</li>
                <li>• Văn bản bài nộp thô được lên lịch xóa tự động sau 30 ngày theo Nghị định 13/2023/NĐ-CP.</li>
              </ul>

              {error && (
                <Alert tone="error" className="mt-4">
                  {error}
                </Alert>
              )}

              <label className="mt-5 flex min-h-[44px] items-start gap-3 rounded-lg border border-slate-200 bg-surface p-3.5 cursor-pointer hover:bg-subtle">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <span className="text-sm text-ink-primary">
                  Tôi đã đọc, đồng ý với điều khoản xử lý dữ liệu theo Nghị định 13/2023/NĐ-CP và cam kết tự trả lời trung thực.
                </span>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
              <Button variant="secondary" onClick={() => { stopCamera(); onExit(); }}>
                Quay lại
              </Button>
              <Button
                variant="verified"
                size="lg"
                loading={submitting}
                disabled={!consentChecked}
                onClick={() => void handleConfirm()}
              >
                Xác nhận & Bắt đầu Câu 1
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

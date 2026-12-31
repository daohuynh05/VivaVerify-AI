"use client";

import * as React from "react";
import Link from "next/link";
import { Check, FileText, KeyRound, Sparkles, Upload, X } from "lucide-react";
import { Alert, Badge, Button, Card } from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api";
import type { AssignmentItem, VivaMode, VivaSessionDetail } from "@/types";

const SAMPLE_MOCK_REPORT = `[Trang 1] Báo cáo Đồ án Học máy: Dự báo Khách hàng Rời bỏ (Churn Prediction).
Nhóm 04 sử dụng tập dữ liệu 50.000 thuê bao viễn thông với tỷ lệ rời bỏ thực tế là 6.2%.

[Trang 3] Quy trình Tiền xử lý & Xử lý Mất cân bằng:
Nhóm chia tập dữ liệu thành 80% Train và 20% Test theo phân tầng (Stratified Split), sau đó áp dụng kỹ thuật SMOTE chỉ trên tập Train để tránh rò rỉ dữ liệu (Data Leakage).

[Trang 4] Bảng 2 - Kết quả Thực nghiệm Mô hình:
Mô hình XGBoost + SMOTE đạt Precision = 0.87, Recall = 0.91, F1-score = 0.89 và ROC-AUC = 0.94, vượt trội hơn Logistic Regression (F1 = 0.74).

[Trang 6] Kiến trúc Triển khai API:
Hệ thống đóng gói mô hình bằng FastAPI trên 4 vCPU, đạt độ trễ suy luận P95 là 42ms với chi phí dự kiến 1.200đ / 1.000 lượt dự đoán.`;

export interface UploadStepProps {
  assignments: AssignmentItem[];
  onAssignmentsUpdated: (items: AssignmentItem[]) => void;
  onSessionCreated: (session: VivaSessionDetail) => void;
}

export function UploadStep({
  assignments,
  onAssignmentsUpdated,
  onSessionCreated,
}: UploadStepProps) {
  const [selectedId, setSelectedId] = React.useState<number | null>(
    assignments[0]?.id ?? null
  );
  const [accessCode, setAccessCode] = React.useState("");
  const [lookingUp, setLookingUp] = React.useState(false);
  const [mode, setMode] = React.useState<VivaMode>("mock");
  const [inputTab, setInputTab] = React.useState<"file" | "text">("file");
  const [file, setFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [pastedText, setPastedText] = React.useState("");
  const [groupRole, setGroupRole] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<{ status?: number; message: string } | null>(null);

  React.useEffect(() => {
    if (
      assignments.length > 0 &&
      (selectedId === null || !assignments.some((a) => a.id === selectedId))
    ) {
      setSelectedId(assignments[0].id);
    }
  }, [assignments, selectedId]);

  const selectedAssignment = assignments.find((a) => a.id === selectedId) ?? null;

  React.useEffect(() => {
    if (selectedAssignment && !selectedAssignment.allow_mock && mode === "mock") {
      setMode("verified");
    }
  }, [selectedAssignment, mode]);

  const handleLookupAccessCode = async () => {
    const cleaned = accessCode.trim().toUpperCase();
    if (!cleaned) return;
    setError(null);
    setLookingUp(true);
    try {
      const found = await apiFetch<AssignmentItem[]>(
        `/api/assignments?access_code=${encodeURIComponent(cleaned)}`
      );
      if (found.length === 0) {
        setError({ message: `Không tìm thấy học phần với mã truy cập "${cleaned}".` });
      } else {
        const target = found[0];
        if (!assignments.some((a) => a.id === target.id)) {
          onAssignmentsUpdated([target, ...assignments]);
        }
        setSelectedId(target.id);
        setAccessCode("");
      }
    } catch (err) {
      setError({
        message: err instanceof ApiError ? err.detail : "Không tra cứu được mã lớp.",
      });
    } finally {
      setLookingUp(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedAssignment) {
      setError({ message: "Vui lòng chọn học phần hoặc nhập mã truy cập từ giảng viên." });
      return;
    }
    if (inputTab === "file" && !file) {
      setError({
        message: "Vui lòng chọn tệp PDF/TXT/Markdown hoặc chuyển sang tab Dán văn bản.",
      });
      return;
    }
    if (inputTab === "text" && pastedText.trim().length < 20) {
      setError({ message: "Nội dung bài nộp quá ngắn (cần tối thiểu 20 ký tự)." });
      return;
    }
    if (file && file.size > 10 * 1024 * 1024) {
      setError({
        status: 413,
        message: "Tệp tải lên vượt quá 10MB. Hãy nén tệp PDF hoặc dán trực tiếp văn bản.",
      });
      return;
    }

    setCreating(true);
    try {
      const form = new FormData();
      form.append("assignment_id", String(selectedAssignment.id));
      form.append("mode", mode);
      form.append("group_role_description", groupRole.trim());
      if (inputTab === "file" && file) {
        form.append("file", file);
      } else {
        form.append("pasted_text", pastedText.trim());
      }

      const session = await apiFetch<VivaSessionDetail>("/api/viva/sessions", {
        method: "POST",
        body: form,
      });
      onSessionCreated(session);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ status: err.status, message: err.detail });
      } else {
        setError({ message: "Không thể khởi tạo phiên vấn đáp. Vui lòng thử lại." });
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) setFile(dropped);
  };

  return (
    <Card variant="elevated" padding="none" className="overflow-hidden">
      <div className="border-b border-slate-200/90 bg-canvas/60 px-6 py-4">
        <h2 className="text-base font-bold tracking-tight text-ink-primary">
          Khởi tạo phiên vấn đáp mới
        </h2>
        <p className="mt-0.5 text-xs text-ink-secondary">
          Chọn học phần, chế độ thi và nộp tệp báo cáo (tối đa 10MB) để hệ thống trích xuất luận điểm.
        </p>
      </div>

      <form onSubmit={(e) => void handleCreateSession(e)} className="divide-y divide-slate-200/80">
        {error && (
          <div className="px-6 py-4">
            <Alert
              tone="error"
              action={
                error.status === 402 ? (
                  <Link
                    href="/billing"
                    className="inline-flex min-h-[36px] items-center rounded-md bg-brand px-3 text-xs font-medium text-white hover:bg-brand-hover"
                  >
                    Mở trang Gói cước
                  </Link>
                ) : undefined
              }
            >
              {error.message}
            </Alert>
          </div>
        )}

        {/* Section 1: Assignment & Access Code */}
        <div className="space-y-3 px-6 py-5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="assignmentSelect" className="text-sm font-semibold text-ink-primary">
              Học phần / Bài kiểm tra
            </label>
            {selectedAssignment && (
              <span className="font-mono text-xs tabular-nums text-ink-muted">
                {selectedAssignment.max_questions} câu · {selectedAssignment.time_limit_minutes} phút
              </span>
            )}
          </div>

          {assignments.length > 0 ? (
            <select
              id="assignmentSelect"
              value={selectedId ?? ""}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="min-h-[44px] w-full max-w-full min-w-0 truncate rounded-lg border border-slate-300 bg-surface px-3.5 text-sm font-medium text-ink-primary transition-shadow focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.course_code}] {a.title}
                </option>
              ))}
            </select>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-300 bg-canvas px-3.5 py-3 text-sm text-ink-secondary">
              Chưa có học phần sẵn trong tổ chức của bạn. Nhập mã truy cập từ giảng viên bên dưới.
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Có mã lớp riêng? Nhập mã truy cập (vd: INT440-A1B2)"
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-canvas pl-9 pr-3 font-mono text-xs text-ink-primary placeholder:font-sans placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={lookingUp}
              onClick={() => void handleLookupAccessCode()}
              className="min-h-[42px] shrink-0"
            >
              Tra mã lớp
            </Button>
          </div>
        </div>

        {/* Section 2: Mode Selection */}
        <div className="space-y-3 px-6 py-5">
          <span className="block text-sm font-semibold text-ink-primary">Chế độ vấn đáp</span>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={selectedAssignment ? !selectedAssignment.allow_mock : false}
              onClick={() => setMode("mock")}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                mode === "mock"
                  ? "border-brand bg-blue-50/70 ring-1 ring-brand/20"
                  : "border-slate-200 bg-surface hover:border-slate-300 hover:bg-canvas"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink-primary">
                  Luyện tập (Mock)
                </span>
                {mode === "mock" ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  <Badge tone="brand">Tự luyện</Badge>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Nhận phản hồi và phản ví dụ Socratic ngay sau mỗi câu, không tính điểm chính thức.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("verified")}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                mode === "verified"
                  ? "border-verified bg-emerald-50/70 ring-1 ring-verified/20"
                  : "border-slate-200 bg-surface hover:border-slate-300 hover:bg-canvas"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink-primary">
                  Thi xác thực (Verified)
                </span>
                {mode === "verified" ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-verified text-white">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  <Badge tone="verified">Chứng thư</Badge>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Yêu cầu đồng thuận NĐ 13 và camera; gửi về Giảng viên hoặc HR duyệt Proof Card.
              </p>
            </button>
          </div>
        </div>

        {/* Optional Group Role */}
        {selectedAssignment?.is_group && (
          <div className="space-y-2 px-6 py-5">
            <label htmlFor="groupRole" className="block text-sm font-semibold text-ink-primary">
              Phần việc phụ trách trong nhóm (Cross-Viva)
            </label>
            <input
              id="groupRole"
              type="text"
              value={groupRole}
              onChange={(e) => setGroupRole(e.target.value)}
              placeholder="Ví dụ: Xây dựng pipeline tiền xử lý SMOTE và API FastAPI..."
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3.5 text-sm text-ink-primary focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        )}

        {/* Section 3: Submission Upload or Paste */}
        <div className="space-y-3 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink-primary">
              Bài báo cáo / Mã nguồn nộp
            </span>
            <div className="inline-flex rounded-lg bg-subtle p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setInputTab("file")}
                className={`min-h-[32px] rounded-md px-3 font-medium transition-colors cursor-pointer ${
                  inputTab === "file"
                    ? "bg-surface text-ink-primary shadow-sm"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Tải tệp (PDF/TXT/Code)
              </button>
              <button
                type="button"
                onClick={() => setInputTab("text")}
                className={`min-h-[32px] rounded-md px-3 font-medium transition-colors cursor-pointer ${
                  inputTab === "text"
                    ? "bg-surface text-ink-primary shadow-sm"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                Dán văn bản
              </button>
            </div>
          </div>

          {inputTab === "file" ? (
            file ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-primary">
                      {file.name}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-ink-muted">
                      {(file.size / 1024).toFixed(1)} KB · Sẵn sàng trích xuất
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  aria-label="Gỡ tệp đã chọn"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-secondary hover:bg-white hover:text-danger cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-[128px] flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? "border-brand bg-blue-50/70"
                    : "border-slate-300 bg-canvas hover:border-brand hover:bg-blue-50/30"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-surface text-brand shadow-sm">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="mt-2.5 text-sm font-semibold text-ink-primary">
                  Kéo thả tệp vào đây hoặc bấm để chọn
                </span>
                <span className="mt-1 text-xs text-ink-muted">
                  Hỗ trợ PDF, TXT, Markdown, mã nguồn · Tối đa 10MB (PDF cần có lớp chữ)
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.py,.ts,.tsx,.js,.jsx,.json,.csv"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
            )
          ) : (
            <div>
              <textarea
                rows={6}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán nội dung báo cáo, số liệu thực nghiệm hoặc đoạn mã nguồn..."
                className="w-full rounded-xl border border-slate-300 bg-surface p-3.5 text-sm leading-relaxed text-ink-primary transition-shadow focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
              {mode === "mock" && (
                <button
                  type="button"
                  onClick={() => setPastedText(SAMPLE_MOCK_REPORT)}
                  className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-brand hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Điền nhanh báo cáo mẫu để thử chế độ Mock
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bg-canvas/50 px-6 py-4">
          <Button type="submit" size="lg" loading={creating} className="w-full">
            <FileText className="h-4 w-4" aria-hidden="true" />
            {creating
              ? "Đang bóc tách trích dẫn & tạo câu hỏi đầu tiên..."
              : "Tạo phiên & Sinh câu hỏi đầu tiên"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  ChevronRight,
  Clock3,
  FileCode,
  FileText,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  UserRound,
  X,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  RadioCardItem,
  RadioGroup,
  RadixTabs,
  RadixTabsContent,
  RadixTabsList,
  RadixTabsTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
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
  const [showAccessCode, setShowAccessCode] = React.useState(false);
  const [accessCode, setAccessCode] = React.useState("");
  const [lookingUp, setLookingUp] = React.useState(false);
  const [mode, setMode] = React.useState<VivaMode>("mock");
  const [inputTab, setInputTab] = React.useState<"file" | "text">("file");
  const [file, setFile] = React.useState<File | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [pastedText, setPastedText] = React.useState("");
  const [groupRole, setGroupRole] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<{
    status?: number;
    message: string;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (
      assignments.length > 0 &&
      (selectedId === null || !assignments.some((a) => a.id === selectedId))
    ) {
      setSelectedId(assignments[0].id);
    }
  }, [assignments, selectedId]);

  const selectedAssignment =
    assignments.find((a) => a.id === selectedId) ?? null;

  React.useEffect(() => {
    if (
      selectedAssignment &&
      !selectedAssignment.allow_mock &&
      mode === "mock"
    ) {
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
        setError({
          message: `Không tìm thấy học phần với mã truy cập "${cleaned}".`,
        });
      } else {
        const target = found[0];
        if (!assignments.some((a) => a.id === target.id)) {
          onAssignmentsUpdated([target, ...assignments]);
        }
        setSelectedId(target.id);
        setAccessCode("");
        setShowAccessCode(false);
      }
    } catch (err) {
      setError({
        message:
          err instanceof ApiError ? err.detail : "Không tra cứu được mã lớp.",
      });
    } finally {
      setLookingUp(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedAssignment) {
      setError({
        message:
          "Vui lòng chọn học phần hoặc nhập mã truy cập từ giảng viên.",
      });
      return;
    }
    if (inputTab === "file" && !file) {
      setError({
        message:
          "Vui lòng chọn tệp PDF/TXT/Markdown hoặc chuyển sang tab Dán văn bản.",
      });
      return;
    }
    if (inputTab === "text" && pastedText.trim().length < 20) {
      setError({
        message: "Nội dung bài nộp quá ngắn (cần tối thiểu 20 ký tự).",
      });
      return;
    }
    if (file && file.size > 10 * 1024 * 1024) {
      setError({
        status: 413,
        message:
          "Tệp tải lên vượt quá 10MB. Hãy nén tệp PDF hoặc dán trực tiếp văn bản.",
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
        setError({
          message: "Không thể khởi tạo phiên vấn đáp. Vui lòng thử lại.",
        });
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <Card
      variant="default"
      padding="none"
      className="min-w-0 px-4 py-5 sm:px-6 sm:py-6 lg:px-7"
    >
      {/* Header matching Figma Make 1:1 */}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b border-line pb-5">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[15px] bg-mint text-moss">
            <AudioLines className="h-6 w-6" strokeWidth={1.65} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[clamp(1.25rem,2vw,1.6rem)] font-bold leading-tight tracking-[-0.045em] text-ink">
              Bắt đầu phiên vấn đáp mới
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Chọn học phần, nộp bài và chuẩn bị bảo vệ lập luận.
            </p>
          </div>
        </div>
        {selectedAssignment && (
          <Badge tone="neutral">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedAssignment.max_questions} câu ·{" "}
            {selectedAssignment.time_limit_minutes} phút
          </Badge>
        )}
      </div>

      <form
        noValidate
        onSubmit={(e) => void handleCreateSession(e)}
        className="space-y-5 pt-4"
      >
        {/* 1. Assignment Select (Radix UI) + Inline Access Code Lookup */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span id="course-select-label" className="text-sm font-bold text-ink">
              Học phần
            </span>
            <button
              type="button"
              onClick={() => setShowAccessCode((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-moss transition-colors hover:bg-canvas cursor-pointer"
            >
              {showAccessCode ? "Chọn từ danh sách" : "Nhập mã lớp"}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {showAccessCode || assignments.length === 0 ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                aria-labelledby="course-select-label"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                placeholder="Nhập mã lớp do giảng viên cung cấp (vd: INT440-A1B2)"
                className="min-h-[48px] w-full flex-1 rounded-xl border border-line bg-white px-3.5 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted focus:border-moss focus:outline-none"
              />
              <Button
                variant="secondary"
                loading={lookingUp}
                onClick={() => void handleLookupAccessCode()}
                className="min-h-[48px] shrink-0"
              >
                Tra mã lớp
              </Button>
            </div>
          ) : (
            <Select
              value={selectedId !== null ? String(selectedId) : ""}
              onValueChange={(val) => setSelectedId(Number(val))}
            >
              <SelectTrigger
                aria-labelledby="course-select-label"
                className="min-h-[58px]"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <BookOpen
                    className="h-[18px] w-[18px] shrink-0 text-moss"
                    strokeWidth={1.65}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {selectedAssignment ? (
                      <>
                        <span className="block truncate text-sm font-semibold text-ink">
                          [{selectedAssignment.course_code}]{" "}
                          {selectedAssignment.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ink-muted">
                          {selectedAssignment.assignment_type} ·{" "}
                          {selectedAssignment.max_questions} câu hỏi Socratic
                        </span>
                      </>
                    ) : (
                      <SelectValue placeholder="Chọn học phần..." />
                    )}
                  </span>
                </span>
              </SelectTrigger>
              <SelectContent>
                {assignments.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    [{a.course_code}] {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {selectedAssignment?.is_group && (
            <div className="mt-3">
              <label
                htmlFor="groupRole"
                className="flex items-center gap-1.5 text-sm font-semibold text-ink"
              >
                <UserRound className="h-4 w-4 text-moss" aria-hidden="true" />
                Vai trò trong nhóm{" "}
                <span className="font-normal text-ink-muted">(Cross-Viva)</span>
              </label>
              <input
                id="groupRole"
                type="text"
                value={groupRole}
                onChange={(e) => setGroupRole(e.target.value)}
                placeholder="Ví dụ: Xây dựng pipeline SMOTE và API FastAPI..."
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* 2. Viva Mode Selection (Radix RadioGroup) */}
        <div>
          <p id="viva-mode-label" className="mb-2 text-sm font-bold text-ink">
            Chế độ vấn đáp
          </p>
          <RadioGroup
            aria-labelledby="viva-mode-label"
            value={mode}
            onValueChange={(v) => setMode(v as VivaMode)}
            className="sm:grid-cols-2"
          >
            <RadioCardItem
              value="mock"
              disabled={selectedAssignment ? !selectedAssignment.allow_mock : false}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-skywash text-moss">
                <AudioLines className="h-[17px] w-[17px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug text-ink">
                  Luyện tập{" "}
                  <span className="font-normal text-ink-muted">(Mock)</span>
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-muted">
                  Tự rèn lập luận, không cấp chứng thư
                </span>
              </span>
            </RadioCardItem>

            <RadioCardItem value="verified">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-mint text-moss">
                <ShieldCheck className="h-[17px] w-[17px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold leading-snug text-ink">
                  Thi xác thực{" "}
                  <span className="font-normal text-ink-muted">(Verified)</span>
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-muted">
                  Người chấm duyệt để cấp chứng thư
                </span>
              </span>
            </RadioCardItem>
          </RadioGroup>
        </div>

        {/* 3. Submission Input (Radix Tabs: Upload vs Paste) */}
        <div>
          <RadixTabs
            value={inputTab}
            onValueChange={(val) => {
              setInputTab(val as "file" | "text");
              setError(null);
            }}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">Bài nộp</h3>
              <RadixTabsList variant="subtle" aria-label="Cách nhập bài nộp">
                <RadixTabsTrigger value="file" variant="subtle">
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  Tải tệp
                </RadixTabsTrigger>
                <RadixTabsTrigger value="text" variant="subtle">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Dán văn bản
                </RadixTabsTrigger>
              </RadixTabsList>
            </div>

            <RadixTabsContent value="file">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setIsDragging(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) {
                    setFile(dropped);
                    setError(null);
                  }
                }}
                className={cn(
                  "flex min-h-[156px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#b7bfaf] bg-[#f6f7f0] px-4 py-5 text-center transition-colors",
                  isDragging && "border-moss bg-mint"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,.py,.ts,.tsx,.js,.jsx,.json,.csv"
                  className="hidden"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null);
                    setError(null);
                  }}
                />
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e7eddf] text-moss">
                  {file ? (
                    <FileCode className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <UploadCloud className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
                  )}
                </span>

                {file ? (
                  <>
                    <p className="max-w-full break-all text-sm font-semibold text-ink">
                      {file.name}
                    </p>
                    <p className="font-mono text-xs text-ink-muted">
                      {(file.size / 1024).toFixed(1)} KB · Sẵn sàng trích xuất
                    </p>
                    <div className="mt-1 flex flex-wrap justify-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Đổi tệp
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setFile(null)}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Gỡ tệp
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-ink">
                      Kéo và thả tệp vào đây
                    </p>
                    <p className="text-xs text-ink-muted">
                      PDF, TXT, mã nguồn · Tối đa 10 MB
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-1"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Chọn tệp
                    </Button>
                  </>
                )}
              </div>
            </RadixTabsContent>

            <RadixTabsContent value="text">
              <textarea
                rows={6}
                aria-label="Nội dung văn bản bài nộp"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Dán nội dung báo cáo, số liệu thực nghiệm hoặc đoạn mã nguồn cần vấn đáp..."
                className="w-full rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-moss focus:outline-none"
              />
              {mode === "mock" && (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-muted">
                    Tối thiểu 20 ký tự để bóc tách luận điểm.
                  </span>
                  <button
                    type="button"
                    onClick={() => setPastedText(SAMPLE_MOCK_REPORT)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-moss hover:bg-mint/60 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Dùng văn bản mẫu (Mock)
                  </button>
                </div>
              )}
            </RadixTabsContent>
          </RadixTabs>
        </div>

        {error && (
          <Alert
            tone="error"
            action={
              error.status === 402 ? (
                <Button size="sm" variant="primary" asChild>
                  <Link href="/billing">Mở Gói cước</Link>
                </Button>
              ) : undefined
            }
          >
            {error.message}
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line pt-4">
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <LockKeyhole className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
            Bài nộp không hiển thị công khai.
          </p>
          <Button type="submit" size="lg" loading={creating}>
            <Sparkles className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            {creating
              ? "Đang bóc tách bài nộp..."
              : "Tạo phiên & Sinh câu hỏi"}
            {!creating && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </div>
      </form>
    </Card>
  );
}

"use client";

import * as React from "react";
import { BookOpen, Check, Copy, Plus, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CreateAssignmentModal } from "@/components/lecturer/CreateAssignmentModal";
import { MisconceptionHeatmap } from "@/components/lecturer/MisconceptionHeatmap";
import { SessionReviewDrawer } from "@/components/lecturer/SessionReviewDrawer";
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch, ApiError, formatScore } from "@/lib/api";
import type { AssignmentAnalytics, AssignmentItem } from "@/types";

type SessionFilter = "all" | "pending_review" | "flagged";

export default function LecturerPortalPage() {
  const { user, loading: authLoading, logout } = useAuth({
    requiredRoles: ["lecturer", "hr_recruiter", "org_admin", "super_admin"],
  });

  const [assignments, setAssignments] = React.useState<AssignmentItem[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [analytics, setAnalytics] = React.useState<AssignmentAnalytics | null>(null);
  const [loadingList, setLoadingList] = React.useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = React.useState(false);
  const [error, setError] = React.useState("");
  const [toast, setToast] = React.useState("");
  const [filter, setFilter] = React.useState<SessionFilter>("all");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [reviewSessionId, setReviewSessionId] = React.useState<number | null>(null);
  const [copiedCode, setCopiedCode] = React.useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAssignments = React.useCallback(async (preferId?: number) => {
    setError("");
    try {
      const list = await apiFetch<AssignmentItem[]>("/api/assignments");
      setAssignments(list);
      if (preferId) {
        setSelectedId(preferId);
      } else if (list.length > 0) {
        setSelectedId((prev) =>
          prev && list.some((a) => a.id === prev) ? prev : list[0].id
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không tải được danh sách học phần.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadAnalytics = React.useCallback(async (assignmentId: number) => {
    setLoadingAnalytics(true);
    setError("");
    try {
      const data = await apiFetch<AssignmentAnalytics>(
        `/api/assignments/${assignmentId}/analytics`
      );
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không tải được thống kê học phần.");
      setAnalytics(null);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const userId = user?.id;
  React.useEffect(() => {
    if (!authLoading && userId) {
      void loadAssignments();
    }
  }, [authLoading, userId, loadAssignments]);

  React.useEffect(() => {
    if (selectedId) {
      void loadAnalytics(selectedId);
    } else {
      setAnalytics(null);
    }
  }, [selectedId, loadAnalytics]);

  const copyAccessCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const filteredSessions = React.useMemo(() => {
    const list = analytics?.sessions ?? [];
    if (filter === "pending_review") {
      return list.filter((s) => !s.lecturer_approved && s.status === "completed");
    }
    if (filter === "flagged") {
      return list.filter((s) => s.anti_cheat_risk_score >= 50 || s.diagnosis_label === "surface_ai_copy");
    }
    return list;
  }, [analytics, filter]);

  return (
    <AppShell
      user={user}
      onLogout={logout}
      rightSlot={
        user ? (
          <Badge tone="brand" className="hidden font-mono tabular-nums sm:inline-flex">
            Quota Org: {user.org_verified_quota_used}/{user.org_verified_quota_total}
          </Badge>
        ) : null
      }
    >
      <div className="space-y-5">
        {toast && <Alert tone="success">{toast}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Sidebar: Organization Assignments */}
          <aside className="space-y-3 lg:col-span-3">
            <Button className="w-full" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tạo học phần mới
            </Button>

            {loadingList ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : assignments.length === 0 ? (
              <EmptyState
                className="py-8"
                icon={<BookOpen className="h-5 w-5" />}
                title="Chưa có học phần"
                description="Tạo học phần đầu tiên để lấy mã truy cập gửi cho sinh viên hoặc ứng viên."
              />
            ) : (
              <>
                {/* Mobile dropdown */}
                <div className="lg:hidden">
                  <label htmlFor="mobileAsg" className="sr-only">
                    Chọn học phần
                  </label>
                  <select
                    id="mobileAsg"
                    value={selectedId ?? ""}
                    onChange={(e) => setSelectedId(Number(e.target.value))}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-surface px-3 text-sm"
                  >
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        [{a.course_code}] {a.title} ({a.total_sessions} phiên)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Desktop vertical list */}
                <div className="hidden space-y-2 lg:block">
                  {assignments.map((a) => {
                    const active = a.id === selectedId;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedId(a.id)}
                        className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? "border-brand bg-blue-50/70"
                            : "border-slate-200 bg-surface hover:bg-subtle"
                        }`}
                      >
                        <p className="font-mono text-xs font-semibold text-brand">
                          {a.course_code}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-ink-primary">
                          {a.title}
                        </p>
                        <p className="mt-1.5 font-mono text-xs tabular-nums text-ink-muted">
                          {a.total_sessions} phiên · TB {formatScore(a.avg_score)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </aside>

          {/* Main Area: Analytics, Heatmap & Sessions */}
          <section className="space-y-5 lg:col-span-9">
            {loadingAnalytics ? (
              <div className="space-y-4">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-52 w-full" />
              </div>
            ) : !analytics ? (
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title="Chọn một học phần để xem thống kê"
                description="Mọi dữ liệu học phần và phiên thi đều được cách ly chặt trong phạm vi tổ chức của bạn."
              />
            ) : (
              <>
                <Card padding="md">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <span className="font-mono text-xs font-semibold text-brand">
                        {analytics.assignment.course_code}
                      </span>
                      <h1 className="mt-0.5 text-xl font-bold text-ink-primary">
                        {analytics.assignment.title}
                      </h1>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyAccessCode(analytics.assignment.access_code)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-canvas px-3 py-1.5 font-mono text-xs font-semibold text-ink-primary hover:border-brand cursor-pointer"
                    >
                      <span>Mã lớp: {analytics.assignment.access_code}</span>
                      {copiedCode ? (
                        <Check className="h-3.5 w-3.5 text-verified" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-ink-muted" />
                      )}
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-200 bg-canvas p-3.5">
                      <p className="text-xs text-ink-muted">Tổng phiên vấn đáp</p>
                      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink-primary">
                        {analytics.assignment.total_sessions}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-canvas p-3.5">
                      <p className="text-xs text-ink-muted">Điểm trung bình</p>
                      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-brand">
                        {formatScore(analytics.assignment.avg_score)}
                        <span className="text-sm font-normal text-ink-muted"> / 10</span>
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-canvas p-3.5">
                      <p className="text-xs text-ink-muted">Phiên có cảnh báo cao</p>
                      <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-danger">
                        {analytics.assignment.flagged_count}
                      </p>
                    </div>
                  </div>
                </Card>

                <MisconceptionHeatmap
                  breakdown={analytics.diagnosis_breakdown}
                  heatmap={analytics.misconception_heatmap}
                />

                {/* Sessions Table */}
                <Card padding="none">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-ink-primary">
                      Danh sách phiên thi ({filteredSessions.length})
                    </h2>
                    <div className="inline-flex rounded-lg bg-subtle p-0.5 text-xs">
                      {(
                        [
                          { id: "all", label: "Tất cả" },
                          { id: "pending_review", label: "Chờ duyệt" },
                          { id: "flagged", label: "Có cờ cảnh báo" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFilter(opt.id)}
                          className={`min-h-[32px] rounded-md px-3 font-medium cursor-pointer ${
                            filter === opt.id
                              ? "bg-surface text-ink-primary shadow-sm"
                              : "text-ink-secondary"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredSessions.length === 0 ? (
                    <div className="p-6">
                      <EmptyState
                        className="border-0 py-6"
                        title="Chưa có phiên thi phù hợp bộ lọc"
                        description={`Chia sẻ mã truy cập ${analytics.assignment.access_code} để sinh viên hoặc ứng viên bắt đầu nộp bài.`}
                      />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                            <th className="px-5 py-3">Sinh viên / Ứng viên</th>
                            <th className="px-4 py-3">Chế độ</th>
                            <th className="px-4 py-3">Điểm</th>
                            <th className="px-4 py-3">Chẩn đoán</th>
                            <th className="px-4 py-3">Rủi ro</th>
                            <th className="px-5 py-3 text-right">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredSessions.map((s) => (
                            <tr key={s.id} className="hover:bg-canvas/70">
                              <td className="px-5 py-3.5">
                                <p className="font-medium text-ink-primary">{s.student_name}</p>
                                <p className="font-mono text-xs text-ink-muted">
                                  {s.student_code || s.student_email}
                                </p>
                              </td>
                              <td className="px-4 py-3.5">
                                <Badge tone={s.mode === "verified" ? "verified" : "brand"}>
                                  {s.mode === "verified" ? "Verified" : "Mock"}
                                </Badge>
                              </td>
                              <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-ink-primary">
                                {formatScore(s.lecturer_final_score ?? s.overall_score)}
                                {s.lecturer_approved && (
                                  <span className="ml-1.5 text-xs font-sans font-normal text-verified">
                                    ✓ Duyệt
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                {s.diagnosis_label === "genuine_mastery" ? (
                                  <Badge tone="verified">Hiểu thật</Badge>
                                ) : s.diagnosis_label === "cognitive_misconception" ? (
                                  <Badge tone="warning">Ngộ nhận</Badge>
                                ) : s.diagnosis_label === "surface_ai_copy" ? (
                                  <Badge tone="danger">Chép AI</Badge>
                                ) : (
                                  <Badge tone="neutral">Đang thi</Badge>
                                )}
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs tabular-nums">
                                <span
                                  className={
                                    s.anti_cheat_risk_score >= 50
                                      ? "inline-flex items-center gap-1 font-semibold text-danger"
                                      : "text-ink-secondary"
                                  }
                                >
                                  {s.anti_cheat_risk_score >= 50 && (
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                  )}
                                  {Math.round(s.anti_cheat_risk_score)}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setReviewSessionId(s.id)}
                                >
                                  Xem & Duyệt
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </>
            )}
          </section>
        </div>
      </div>

      <CreateAssignmentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          showToast(`Đã tạo học phần "${created.title}" · Mã lớp: ${created.access_code}`);
          void loadAssignments(created.id);
        }}
      />

      <SessionReviewDrawer
        sessionId={reviewSessionId}
        onClose={() => setReviewSessionId(null)}
        onReviewed={(updated) => {
          showToast(
            `Đã duyệt Proof Card cho ${updated.student_name} (${formatScore(
              updated.lecturer_final_score
            )}/10)`
          );
          if (selectedId) void loadAnalytics(selectedId);
          void loadAssignments(selectedId ?? undefined);
        }}
      />
    </AppShell>
  );
}

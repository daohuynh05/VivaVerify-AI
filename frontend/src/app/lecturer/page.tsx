"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { WARM_SPRING } from "@/components/motion";
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Flag,
  GraduationCap,
  Layers,
  LockKeyhole,
  Plus,
} from "lucide-react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { CreateAssignmentModal } from "@/components/lecturer/CreateAssignmentModal";
import { MisconceptionHeatmap } from "@/components/lecturer/MisconceptionHeatmap";
import { SessionReviewDrawer } from "@/components/lecturer/SessionReviewDrawer";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch, ApiError, formatScore } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { AssignmentAnalytics, AssignmentItem } from "@/types";

type SessionFilter = "all" | "pending_review" | "flagged";
const PAGE_SIZE = 5;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[parts.length - 2]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export default function LecturerPortalPage() {
  const { user, loading: authLoading, logout } = useAuth({
    requiredRoles: ["lecturer", "hr_recruiter", "org_admin", "super_admin"],
  });

  const [section, setSection] = React.useState("home");
  const [assignments, setAssignments] = React.useState<AssignmentItem[]>([]);
  const [selectedId, setSelectedId] = React.useState<number | null>(null);
  const [analytics, setAnalytics] = React.useState<AssignmentAnalytics | null>(
    null
  );
  const [loadingList, setLoadingList] = React.useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = React.useState(false);
  const [error, setError] = React.useState("");
  const [toast, setToast] = React.useState("");
  const [filter, setFilter] = React.useState<SessionFilter>("all");
  const [page, setPage] = React.useState(0);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [reviewSessionId, setReviewSessionId] = React.useState<number | null>(
    null
  );
  const [copiedCode, setCopiedCode] = React.useState(false);

  const isRecruiting = user?.role === "hr_recruiter";
  const entityLabel = isRecruiting ? "vị trí" : "học phần";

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
      setError(
        err instanceof ApiError
          ? err.detail
          : "Không tải được danh sách học phần."
      );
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
      setPage(0);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Không tải được thống kê học phần."
      );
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
      showToast(`Đã sao chép mã lớp ${code}`);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const allSessions = React.useMemo(
    () => analytics?.sessions ?? [],
    [analytics]
  );
  const pendingCount = React.useMemo(
    () =>
      allSessions.filter(
        (s) => !s.lecturer_approved && s.status === "completed"
      ).length,
    [allSessions]
  );
  const flaggedCount = React.useMemo(
    () =>
      allSessions.filter(
        (s) =>
          s.anti_cheat_risk_score >= 50 ||
          s.diagnosis_label === "surface_ai_copy"
      ).length,
    [allSessions]
  );

  const filteredSessions = React.useMemo(() => {
    if (filter === "pending_review") {
      return allSessions.filter(
        (s) => !s.lecturer_approved && s.status === "completed"
      );
    }
    if (filter === "flagged") {
      return allSessions.filter(
        (s) =>
          s.anti_cheat_risk_score >= 50 ||
          s.diagnosis_label === "surface_ai_copy"
      );
    }
    return allSessions;
  }, [allSessions, filter]);

  const lastPage = Math.max(
    0,
    Math.ceil(filteredSessions.length / PAGE_SIZE) - 1
  );
  const activePage = Math.min(page, lastPage);
  const pageSessions = filteredSessions.slice(
    activePage * PAGE_SIZE,
    (activePage + 1) * PAGE_SIZE
  );

  return (
    <WorkspaceShell
      kind="lecturer"
      activeId={section}
      onSelectNav={(next) => {
        setSection(next);
        setFilter(next === "reviews" ? "pending_review" : "all");
        setPage(0);
      }}
      user={user}
      onLogout={logout}
    >
      <div className="mx-auto w-full min-w-0 max-w-[1380px] py-1 sm:px-1 md:py-3">
        {/* Warm Editorial Header matching Cổng giảng viên.png 1:1 */}
        <header className="mb-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-moss">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#739069]"
              />
              {isRecruiting
                ? "Cổng tuyển dụng kỹ thuật"
                : "Cổng giảng viên & tuyển dụng"}
            </p>
            <Badge tone="neutral">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              {user?.organization_name || "Cách ly theo tổ chức"}
            </Badge>
          </div>
          <h1 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-bold leading-[1.13] tracking-[-0.055em] text-ink">
            Chào mừng trở lại, {user?.full_name || "Giảng viên"}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {user?.organization_name ||
              "Theo dõi năng lực, bản đồ ngộ nhận và duyệt Chứng thư 1-click."}
          </p>
        </header>

        {/* Course Selector Control Bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2.5 rounded-[24px] border border-line bg-paper p-3 sm:px-4">
          <div className="flex min-w-0 flex-[1_1_18rem] items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-moss">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>

            {loadingList ? (
              <Skeleton className="h-11 flex-1" />
            ) : assignments.length > 0 ? (
              <div className="min-w-0 flex-1">
                <Select
                  value={selectedId !== null ? String(selectedId) : ""}
                  onValueChange={(val) => setSelectedId(Number(val))}
                >
                  <SelectTrigger
                    aria-label={`Chọn ${entityLabel}`}
                    className="min-h-[44px]"
                  >
                    <SelectValue placeholder={`Chọn ${entityLabel}...`} />
                  </SelectTrigger>
                  <SelectContent>
                    {assignments.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        [{a.course_code}] {a.title} ({a.total_sessions} phiên)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <span className="text-sm text-ink-muted">
                Chưa có {entityLabel} nào trong tổ chức của bạn.
              </span>
            )}
          </div>

          {analytics && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                void copyAccessCode(analytics.assignment.access_code)
              }
            >
              {copiedCode ? (
                <Check className="h-4 w-4 text-moss" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              )}
              <span>Mã lớp</span>
              <span className="font-mono font-semibold text-ink">
                {analytics.assignment.access_code}
              </span>
            </Button>
          )}

          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tạo {entityLabel}
          </Button>
        </div>

        {toast && (
          <Alert tone="success" className="mb-4">
            {toast}
          </Alert>
        )}
        {error && (
          <Alert tone="error" className="mb-4">
            {error}
          </Alert>
        )}

        {/* Courses quick grid when on Courses nav tab */}
        {section === "courses" && (
          <Card padding="md" className="mb-4">
            <h2 className="mb-3 text-lg font-bold text-ink">
              {isRecruiting ? "Vị trí đánh giá của tổ chức" : "Học phần của tổ chức"}
            </h2>
            {assignments.length === 0 ? (
              <EmptyState
                title={`Chưa có ${entityLabel}`}
                description={`Bấm "Tạo ${entityLabel}" để sinh mã truy cập gửi cho sinh viên hoặc ứng viên.`}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {assignments.map((a) => {
                  const active = a.id === selectedId;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedId(a.id)}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                        active
                          ? "border-[#9da990] bg-[#eff3e9]"
                          : "border-line bg-[#f7f6f0] hover:border-[#b9c2ae]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-moss">
                          {a.course_code}
                        </span>
                        <Badge tone="neutral">{a.total_sessions} phiên</Badge>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm font-bold text-ink">
                        {a.title}
                      </p>
                      <p className="mt-2 font-mono text-xs text-ink-muted">
                        Mã lớp: {a.access_code} · TB {formatScore(a.avg_score)}/10
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        )}

        {loadingAnalytics ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
            <Skeleton className="h-80 w-full" />
          </div>
        ) : !analytics ? (
          <Card padding="lg">
            <EmptyState
              className="border-0 bg-transparent"
              icon={<BookOpen className="h-5 w-5" />}
              title={`Tạo ${entityLabel} đầu tiên của bạn`}
              description="Mọi dữ liệu học phần và phiên thi đều được cách ly chặt trong phạm vi tổ chức của bạn."
              action={
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tạo {entityLabel} ngay
                </Button>
              }
            />
          </Card>
        ) : (
          <>
            {/* 5 Bento KPI Cards matching Cổng giảng viên.png */}
            {section === "home" && (
              <section
                aria-label="Chỉ số tổng quan"
                className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
              >
                <StatCard
                  title="Tổng phiên vấn đáp"
                  value={analytics.assignment.total_sessions}
                  detail={`Trong ${entityLabel} đang xem`}
                  icon={<AudioLines className="h-4 w-4" />}
                  iconTintClass="bg-skywash text-skywash-ink"
                />
                <StatCard
                  title="Điểm trung bình"
                  value={formatScore(analytics.assignment.avg_score)}
                  unit="/10"
                  detail="Từ các phiên có điểm"
                  icon={<GraduationCap className="h-4 w-4" />}
                  iconTintClass="bg-mint text-moss"
                />
                <StatCard
                  title="Chờ duyệt"
                  value={pendingCount}
                  detail="Phiên cần xem xét"
                  icon={<ClipboardList className="h-4 w-4" />}
                  iconTintClass="bg-apricot text-apricot-ink"
                />
                <StatCard
                  title="Cảnh báo liêm chính"
                  value={analytics.assignment.flagged_count}
                  detail="Tín hiệu cần đối chiếu"
                  icon={<Flag className="h-4 w-4" />}
                  iconTintClass="bg-rosewash text-rosewash-ink"
                />
                <StatCard
                  title="Quota tổ chức"
                  value={user?.org_verified_quota_used ?? 0}
                  unit={`/${user?.org_verified_quota_total ?? 20}`}
                  detail="Lượt Verified đã dùng"
                  icon={<Layers className="h-4 w-4" />}
                  iconTintClass="bg-[#ede8db] text-[#5a574b]"
                  className="col-span-2 sm:col-span-1"
                />
              </section>
            )}

            {/* Main 2-Column Area: Sessions Table + Right Diagnosis & Heatmap */}
            <div
              className={cn(
                "grid grid-cols-[minmax(0,1fr)] items-start gap-4",
                section === "home" &&
                  "xl:grid-cols-[minmax(0,1fr)_320px]"
              )}
            >
              <Card
                variant="default"
                padding="none"
                className="min-w-0 overflow-hidden"
              >
                <div className="px-4 pt-5 pb-3 sm:px-6">
                  <h2 className="text-xl font-bold tracking-tight text-ink">
                    Danh sách phiên thi
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {allSessions.length} phiên · Xem lập luận và duyệt ngay tại bảng
                  </p>
                  <div
                    role="group"
                    aria-label="Lọc danh sách phiên thi"
                    className="no-scrollbar mt-3 flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
                  >
                    {(
                      [
                        { id: "all", label: "Tất cả", count: allSessions.length },
                        {
                          id: "pending_review",
                          label: "Chờ duyệt",
                          count: pendingCount,
                        },
                        {
                          id: "flagged",
                          label: "Có cờ cảnh báo",
                          count: flaggedCount,
                        },
                      ] as const
                    ).map((opt) => {
                      const active = filter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setFilter(opt.id);
                            setPage(0);
                          }}
                          className={cn(
                            "relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer",
                            active
                              ? "text-white"
                              : "text-ink-muted hover:bg-canvas hover:text-ink"
                          )}
                        >
                          {active && (
                            <m.span
                              layoutId="lecturer-filter-pill"
                              transition={WARM_SPRING}
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 rounded-full bg-ink"
                            />
                          )}
                          <span className="relative z-10">{opt.label}</span>
                          <span
                            className={cn(
                              "relative z-10 rounded-full px-1.5 py-0.5 font-mono text-xs tabular-nums",
                              active
                                ? "bg-white/15 text-white"
                                : "bg-canvas text-ink-muted"
                            )}
                          >
                            {opt.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {pageSessions.length === 0 ? (
                  <div className="border-t border-line p-6">
                    <EmptyState
                      className="border-0 bg-transparent py-6"
                      title="Chưa có phiên thi phù hợp bộ lọc"
                      description={`Chia sẻ mã truy cập ${analytics.assignment.access_code} để sinh viên hoặc ứng viên bắt đầu nộp bài.`}
                    />
                  </div>
                ) : (
                  <>
                    <div className="w-full max-w-full overflow-x-auto border-t border-line">
                      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                        <thead className="bg-[#efede4] text-xs font-semibold text-ink-muted">
                          <tr>
                            <th className="px-5 py-3">Người thực hiện</th>
                            <th className="px-3 py-3">Chế độ</th>
                            <th className="px-3 py-3">Điểm</th>
                            <th className="px-3 py-3">Chẩn đoán</th>
                            <th className="px-3 py-3">Rủi ro</th>
                            <th className="px-3 py-3">Trạng thái</th>
                            <th className="px-5 py-3 text-right">
                              <span className="sr-only">Thao tác</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {pageSessions.map((s, idx) => {
                            const avatarTones = [
                              "bg-mint text-moss",
                              "bg-apricot text-apricot-ink",
                              "bg-skywash text-skywash-ink",
                            ];
                            const avatarTone =
                              avatarTones[
                                (activePage * PAGE_SIZE + idx) %
                                  avatarTones.length
                              ];
                            const isHighRisk =
                              s.anti_cheat_risk_score >= 50 ||
                              s.diagnosis_label === "surface_ai_copy";
                            return (
                              <tr
                                key={s.id}
                                className="group transition-colors duration-150 hover:bg-[#f4f2ea]"
                              >
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-2.5">
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        "grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold transition-transform duration-200 group-hover:scale-105",
                                        avatarTone
                                      )}
                                    >
                                      {initialsOf(s.student_name)}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="truncate font-semibold text-ink">
                                        {s.student_name}
                                      </p>
                                      <p className="truncate font-mono text-xs text-ink-muted">
                                        {s.student_code || s.student_email}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 py-4">
                                  <Badge
                                    tone={
                                      s.mode === "verified" ? "sky" : "neutral"
                                    }
                                  >
                                    {s.mode === "verified" && (
                                      <BadgeCheck
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                    {s.mode === "verified" ? "Verified" : "Mock"}
                                  </Badge>
                                </td>
                                <td className="px-3 py-4 font-mono font-semibold tabular-nums whitespace-nowrap text-ink">
                                  {formatScore(
                                    s.lecturer_final_score ?? s.overall_score
                                  )}
                                  <span className="font-normal text-ink-muted">
                                    /10
                                  </span>
                                </td>
                                <td className="px-3 py-4">
                                  {s.diagnosis_label === "genuine_mastery" ? (
                                    <Badge tone="mint">Làm chủ thật</Badge>
                                  ) : s.diagnosis_label ===
                                    "cognitive_misconception" ? (
                                    <Badge tone="peach">Ngộ nhận tư duy</Badge>
                                  ) : s.diagnosis_label === "surface_ai_copy" ? (
                                    <Badge tone="rose">Cảnh báo chép AI</Badge>
                                  ) : (
                                    <Badge tone="neutral">Đang thi</Badge>
                                  )}
                                </td>
                                <td className="px-3 py-4 font-mono text-xs font-semibold tabular-nums">
                                  <span className="inline-flex items-center gap-1.5 text-ink">
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        "h-2 w-2 rounded-full",
                                        isHighRisk
                                          ? "bg-[#b98082]"
                                          : s.anti_cheat_risk_score > 0
                                          ? "bg-[#c09066]"
                                          : "bg-[#819b79]"
                                      )}
                                    />
                                    {Math.round(s.anti_cheat_risk_score)}
                                  </span>
                                </td>
                                <td className="px-3 py-4">
                                  <Badge
                                    tone={
                                      s.lecturer_approved ? "mint" : "peach"
                                    }
                                  >
                                    {s.lecturer_approved
                                      ? "Đã duyệt"
                                      : "Chờ duyệt"}
                                  </Badge>
                                </td>
                                <td className="px-5 py-4 text-right">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setReviewSessionId(s.id)}
                                  >
                                    {s.lecturer_approved ? "Xem" : "Xem & Duyệt"}
                                    <ArrowRight
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3">
                      <p className="text-xs text-ink-muted">
                        Hiển thị {activePage * PAGE_SIZE + 1}–
                        {activePage * PAGE_SIZE + pageSessions.length} /{" "}
                        {filteredSessions.length} phiên
                      </p>
                      {lastPage > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={activePage === 0}
                            aria-label="Trang trước"
                            className="h-9 w-9 px-0"
                            onClick={() => setPage(activePage - 1)}
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={activePage === lastPage}
                            aria-label="Trang sau"
                            className="h-9 w-9 px-0"
                            onClick={() => setPage(activePage + 1)}
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </Card>

              {section === "home" && (
                <MisconceptionHeatmap
                  breakdown={analytics.diagnosis_breakdown}
                  heatmap={analytics.misconception_heatmap}
                  isRecruiting={isRecruiting}
                />
              )}
            </div>
          </>
        )}
      </div>

      <CreateAssignmentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => {
          showToast(
            `Đã tạo ${entityLabel} "${created.title}" · Mã lớp: ${created.access_code}`
          );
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
    </WorkspaceShell>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import {
  AudioLines,
  BadgeCheck,
  ChevronRight,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { Alert, Badge, Skeleton, StatCard } from "@/components/ui";
import { ConsentCameraStep } from "@/components/student/ConsentCameraStep";
import { SessionHistoryList } from "@/components/student/SessionHistoryList";
import { SessionResult } from "@/components/student/SessionResult";
import { UploadStep } from "@/components/student/UploadStep";
import { VivaRoom } from "@/components/student/VivaRoom";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch, ApiError } from "@/lib/api";
import type { AssignmentItem, VivaSessionDetail } from "@/types";

export default function StudentPortalPage() {
  const { user, loading: authLoading, refreshUser, logout } = useAuth();
  const [assignments, setAssignments] = React.useState<AssignmentItem[]>([]);
  const [sessions, setSessions] = React.useState<VivaSessionDetail[]>([]);
  const [dataLoading, setDataLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const [activeSession, setActiveSession] =
    React.useState<VivaSessionDetail | null>(null);
  const [navSection, setNavSection] = React.useState("home");

  const loadWorkspace = React.useCallback(async () => {
    setLoadError("");
    try {
      const [assigns, mySess] = await Promise.all([
        apiFetch<AssignmentItem[]>("/api/assignments"),
        apiFetch<VivaSessionDetail[]>("/api/viva/my-sessions"),
      ]);
      setAssignments(assigns);
      setSessions(mySess);
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.detail
          : "Không tải được dữ liệu phòng thi."
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  const studentId = user?.id;
  React.useEffect(() => {
    if (!authLoading && studentId) {
      void loadWorkspace();
    }
  }, [authLoading, studentId, loadWorkspace]);

  const handleSessionUpdated = React.useCallback(
    (updated: VivaSessionDetail) => {
      setActiveSession(updated);
      setSessions((prev) => {
        const exists = prev.some((s) => s.id === updated.id);
        return exists
          ? prev.map((s) => (s.id === updated.id ? updated : s))
          : [updated, ...prev];
      });
      void refreshUser();
    },
    [refreshUser]
  );

  const handleSelectNav = (id: string) => {
    setNavSection(id);
    if (activeSession) setActiveSession(null);
    if (id === "history") {
      document
        .getElementById("lich-su-phien")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Focus Exam Mode: Step 1 (ND 13 Consent & Camera Check)
  if (activeSession && activeSession.status === "uploaded") {
    return (
      <ConsentCameraStep
        session={activeSession}
        onVerified={handleSessionUpdated}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  // Focus Exam Mode: Step 2 (Active Socratic Viva Room — Calm Focus Mode)
  if (activeSession && activeSession.status === "in_progress") {
    return (
      <VivaRoom
        session={activeSession}
        onSessionUpdated={handleSessionUpdated}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  const completedSessions = sessions.filter(
    (s) => s.status === "completed" || s.status === "reviewed"
  );
  const scoredValues = completedSessions
    .map((s) => s.lecturer_final_score ?? s.overall_score)
    .filter((v): v is number => typeof v === "number");
  const averageScore =
    scoredValues.length > 0
      ? (
          scoredValues.reduce((sum, v) => sum + v, 0) / scoredValues.length
        ).toFixed(1)
      : "—";

  const shortName = user?.full_name
    ? user.full_name.trim().split(/\s+/).slice(-2).join(" ")
    : "bạn";

  return (
    <WorkspaceShell
      kind="student"
      activeId={navSection}
      onSelectNav={handleSelectNav}
      user={user}
      onLogout={logout}
    >
      {authLoading ? (
        <div className="space-y-5 pt-2">
          <Skeleton className="h-14 w-72" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <div className="grid gap-4 lg:grid-cols-12">
            <Skeleton className="h-[460px] lg:col-span-8" />
            <Skeleton className="h-[460px] lg:col-span-4" />
          </div>
        </div>
      ) : activeSession ? (
        <SessionResult
          session={activeSession}
          onBack={() => setActiveSession(null)}
        />
      ) : (
        <div className="pb-4">
          {/* Top Breadcrumb & Warm Editorial Greeting */}
          <header className="mb-5 pt-0.5 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#dedbcf] pb-2">
              <div className="flex items-center gap-2 text-sm whitespace-nowrap text-ink-muted">
                <Link
                  href="/"
                  className="inline-flex min-h-[36px] items-center rounded-lg font-bold text-moss hover:underline"
                >
                  VivaVerify AI
                </Link>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cổng sinh viên</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user?.organization_name && (
                  <Badge tone="neutral">{user.organization_name}</Badge>
                )}
                <Badge tone="mint">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Sinh viên
                </Badge>
              </div>
            </div>

            <div className="pt-4">
              <h1 className="text-[clamp(1.85rem,3vw,2.65rem)] font-bold leading-tight tracking-[-0.06em] text-ink">
                Chào {shortName}!
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Bắt đầu từ bài làm của bạn, tự tin bảo vệ cách mình tư duy.
              </p>
            </div>
          </header>

          {/* 4 Warm Bento KPI Cards */}
          <section
            aria-label="Tổng quan lượt thi"
            className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3"
          >
            <StatCard
              title="Lượt Mock còn lại"
              value={user?.is_pro ? "∞" : user?.mock_quota_remaining ?? 0}
              unit="lượt"
              icon={<AudioLines className="h-[17px] w-[17px]" strokeWidth={1.7} />}
              iconTintClass="bg-skywash text-[#315a5b]"
            />
            <StatCard
              title="Lượt Verified còn lại"
              value={user?.verified_quota_remaining ?? 0}
              unit="lượt"
              icon={<ShieldCheck className="h-[17px] w-[17px]" strokeWidth={1.7} />}
              iconTintClass="bg-mint text-moss"
            />
            <StatCard
              title="Điểm trung bình"
              value={averageScore}
              unit="/ 10"
              icon={<GraduationCap className="h-[17px] w-[17px]" strokeWidth={1.7} />}
              iconTintClass="bg-apricot text-[#795131]"
            />
            <StatCard
              title="Phiên đã hoàn thành"
              value={completedSessions.length}
              unit="phiên"
              icon={<BadgeCheck className="h-[17px] w-[17px]" strokeWidth={1.7} />}
              iconTintClass="bg-[#eeebe2] text-[#5a574b]"
            />
          </section>

          {loadError && (
            <Alert tone="error" className="mt-4">
              {loadError}
            </Alert>
          )}

          {/* Main 2-Column Bento Workspace */}
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(310px,360px)] lg:items-start">
            <div className="min-w-0">
              <UploadStep
                assignments={assignments}
                onAssignmentsUpdated={setAssignments}
                onSessionCreated={handleSessionUpdated}
              />
            </div>
            <div className="min-w-0">
              <SessionHistoryList
                sessions={sessions}
                loading={dataLoading}
                onSelectSession={setActiveSession}
              />
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

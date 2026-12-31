"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Alert, Badge, Skeleton } from "@/components/ui";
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
  const [activeSession, setActiveSession] = React.useState<VivaSessionDetail | null>(null);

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
        err instanceof ApiError ? err.detail : "Không tải được dữ liệu phòng thi."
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

  // Focus Exam Mode: Step 2 (Active Socratic Viva Room — 2 Columns)
  if (activeSession && activeSession.status === "in_progress") {
    return (
      <VivaRoom
        session={activeSession}
        onSessionUpdated={handleSessionUpdated}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  return (
    <AppShell
      user={user}
      onLogout={logout}
      rightSlot={
        user ? (
          <div className="hidden items-center gap-2 sm:flex">
            <Badge tone="brand" className="font-mono tabular-nums">
              Mock: {user.is_pro ? "∞" : user.mock_quota_remaining}
            </Badge>
            <Badge tone="verified" className="font-mono tabular-nums">
              Verified: {user.verified_quota_remaining}
            </Badge>
          </div>
        ) : null
      }
    >
      {authLoading ? (
        <div className="space-y-5">
          <Skeleton className="h-12 w-72" />
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="h-[460px] lg:col-span-7" />
            <Skeleton className="h-[460px] lg:col-span-5" />
          </div>
        </div>
      ) : activeSession ? (
        <SessionResult
          session={activeSession}
          onBack={() => setActiveSession(null)}
        />
      ) : (
        <div className="space-y-6">
          {/* Student Workspace Operational Masthead */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/90 pb-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-primary sm:text-3xl">
                Phòng thi Vấn đáp Socratic
              </h1>
              <p className="mt-1 text-sm text-ink-secondary">
                Nộp báo cáo PDF hoặc mã nguồn để nhận câu hỏi bẻ lái giả định theo đúng trích dẫn từng trang.
              </p>
            </div>

            {user && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-navy px-4 py-2.5 text-white shadow-card">
                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="block text-[11px] text-slate-300">Lượt Mock</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-blue-200">
                      {user.is_pro ? "Không giới hạn" : user.mock_quota_remaining}
                    </span>
                  </div>
                  <span className="h-6 w-px bg-white/15" aria-hidden="true" />
                  <div>
                    <span className="block text-[11px] text-slate-300">Lượt Verified</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-emerald-300">
                      {user.verified_quota_remaining}
                    </span>
                  </div>
                </div>
                <Link
                  href="/billing"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white/10 px-2.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                >
                  Nạp thêm
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {loadError && <Alert tone="error">{loadError}</Alert>}

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-7">
              <UploadStep
                assignments={assignments}
                onAssignmentsUpdated={setAssignments}
                onSessionCreated={handleSessionUpdated}
              />
            </div>
            <div className="min-w-0 lg:col-span-5">
              <SessionHistoryList
                sessions={sessions}
                loading={dataLoading}
                onSelectSession={setActiveSession}
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

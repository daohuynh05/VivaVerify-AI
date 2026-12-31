"use client";

import * as React from "react";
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
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="h-96 lg:col-span-7" />
            <Skeleton className="h-96 lg:col-span-5" />
          </div>
        </div>
      ) : activeSession ? (
        <SessionResult
          session={activeSession}
          onBack={() => setActiveSession(null)}
        />
      ) : (
        <div className="space-y-5">
          {loadError && <Alert tone="error">{loadError}</Alert>}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <UploadStep
                assignments={assignments}
                onAssignmentsUpdated={setAssignments}
                onSessionCreated={handleSessionUpdated}
              />
            </div>
            <div className="lg:col-span-5">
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

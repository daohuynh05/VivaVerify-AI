"use client";

import * as React from "react";
import { AiSettingsPanel } from "@/components/admin/AiSettingsPanel";
import { LogsAndCompliancePanel } from "@/components/admin/LogsAndCompliancePanel";
import { OrgAndUserManager } from "@/components/admin/OrgAndUserManager";
import { OverviewKpis } from "@/components/admin/OverviewKpis";
import { TransactionApprovals } from "@/components/admin/TransactionApprovals";
import { AppShell } from "@/components/layout/AppShell";
import { Alert, Badge, Skeleton, Tabs } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch, ApiError } from "@/lib/api";
import type {
  AdminOrganization,
  AdminOverview,
  AdminUserItem,
  AIUsageLogItem,
  AuditLogItem,
  TransactionItem,
} from "@/types";

type AdminTab = "overview" | "transactions" | "org_users" | "settings" | "logs";

interface SettingsResponse {
  active_resolved_provider: string;
  settings: Record<string, string>;
}

export default function SuperAdminPage() {
  const { user, loading: authLoading, logout } = useAuth({
    requiredRoles: ["super_admin"],
  });

  const [tab, setTab] = React.useState<AdminTab>("overview");
  const [overview, setOverview] = React.useState<AdminOverview | null>(null);
  const [orgs, setOrgs] = React.useState<AdminOrganization[]>([]);
  const [users, setUsers] = React.useState<AdminUserItem[]>([]);
  const [transactions, setTransactions] = React.useState<TransactionItem[]>([]);
  const [settingsData, setSettingsData] = React.useState<Record<string, string>>({});
  const [resolvedProvider, setResolvedProvider] = React.useState("auto");
  const [aiLogs, setAiLogs] = React.useState<AIUsageLogItem[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<AuditLogItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busyTxId, setBusyTxId] = React.useState<number | null>(null);
  const [error, setError] = React.useState("");
  const [toast, setToast] = React.useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = React.useCallback(async () => {
    setError("");
    try {
      const [ov, oList, uList, txList, st, aLogs, auLogs] = await Promise.all([
        apiFetch<AdminOverview>("/api/admin/overview"),
        apiFetch<AdminOrganization[]>("/api/admin/organizations"),
        apiFetch<AdminUserItem[]>("/api/admin/users"),
        apiFetch<TransactionItem[]>("/api/admin/transactions"),
        apiFetch<SettingsResponse>("/api/admin/settings"),
        apiFetch<AIUsageLogItem[]>("/api/admin/ai-logs?limit=40"),
        apiFetch<AuditLogItem[]>("/api/admin/audit-logs?limit=40"),
      ]);
      setOverview(ov);
      setOrgs(oList);
      setUsers(uList);
      setTransactions(txList);
      setSettingsData(st.settings);
      setResolvedProvider(st.active_resolved_provider);
      setAiLogs(aLogs);
      setAuditLogs(auLogs);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Không tải được dữ liệu Super Admin.");
    } finally {
      setLoading(false);
    }
  }, []);

  const adminRole = user?.role;
  React.useEffect(() => {
    if (!authLoading && adminRole === "super_admin") {
      void loadAll();
    }
  }, [authLoading, adminRole, loadAll]);

  const handleTxAction = async (txId: number, action: "approve" | "reject") => {
    setError("");
    setBusyTxId(txId);
    try {
      await apiFetch(`/api/admin/transactions/${txId}/${action}`, { method: "POST" });
      notify(action === "approve" ? "Đã duyệt giao dịch & kích hoạt gói." : "Đã từ chối giao dịch.");
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Thao tác giao dịch thất bại.");
    } finally {
      setBusyTxId(null);
    }
  };

  const pendingCount = transactions.filter((t) => t.status === "pending").length;

  return (
    <AppShell
      user={user}
      onLogout={logout}
      rightSlot={
        <Badge tone="brand" className="hidden font-mono sm:inline-flex">
          AI: {resolvedProvider}
        </Badge>
      }
    >
      <div className="space-y-6">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-moss">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#739069]" />
            Super Admin Control Tower
          </p>
          <h1 className="mt-1.5 text-[clamp(1.65rem,3vw,2.45rem)] font-bold leading-tight tracking-[-0.05em] text-ink">
            Quản trị Doanh thu, Tổ chức &amp; AI VivaVerify
          </h1>
        </div>

        {toast && <Alert tone="success">{toast}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <Tabs<AdminTab>
          value={tab}
          onChange={setTab}
          options={[
            { id: "overview", label: "Tổng quan KPI" },
            { id: "transactions", label: "Duyệt giao dịch", badge: pendingCount },
            { id: "org_users", label: "Tổ chức & Người dùng", badge: orgs.length },
            { id: "settings", label: "AI Provider & VietQR" },
            { id: "logs", label: "Logs & Tuân thủ NĐ 13" },
          ]}
        />

        {loading || !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : tab === "overview" ? (
          <OverviewKpis overview={overview} />
        ) : tab === "transactions" ? (
          <TransactionApprovals
            transactions={transactions}
            busyId={busyTxId}
            onApprove={(id) => void handleTxAction(id, "approve")}
            onReject={(id) => void handleTxAction(id, "reject")}
          />
        ) : tab === "org_users" ? (
          <OrgAndUserManager
            currentAdminId={user?.id}
            organizations={orgs}
            users={users}
            onCreateOrg={async (payload) => {
              await apiFetch("/api/admin/organizations", {
                method: "POST",
                body: JSON.stringify({
                  ...payload,
                  plan_name:
                    payload.org_type === "hr_enterprise"
                      ? "HR Enterprise Pack"
                      : "Campus License",
                  is_active: true,
                }),
              });
              notify(`Đã tạo tổ chức "${payload.name}".`);
              await loadAll();
            }}
            onToggleOrg={async (o) => {
              await apiFetch(`/api/admin/organizations/${o.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                  name: o.name,
                  org_type: o.org_type,
                  plan_name: o.plan_name,
                  verified_quota_total: o.verified_quota_total,
                  monthly_fee_vnd: o.monthly_fee_vnd,
                  is_active: !o.is_active,
                }),
              });
              notify(`Đã cập nhật trạng thái tổ chức ${o.name}.`);
              await loadAll();
            }}
            onToggleUserActive={async (u) => {
              try {
                await apiFetch(`/api/admin/users/${u.id}`, {
                  method: "PATCH",
                  body: JSON.stringify({ is_active: !u.is_active }),
                });
                notify(`Đã ${u.is_active ? "khóa" : "mở khóa"} tài khoản ${u.email}.`);
                await loadAll();
              } catch (err) {
                setError(err instanceof ApiError ? err.detail : "Không cập nhật được người dùng.");
              }
            }}
            onGrantUserPro={async (u) => {
              await apiFetch(`/api/admin/users/${u.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                  is_pro: !u.is_pro,
                  verified_quota_remaining: u.verified_quota_remaining + 5,
                }),
              });
              notify(`Đã cập nhật Pro & +5 Verified cho ${u.full_name}.`);
              await loadAll();
            }}
          />
        ) : tab === "settings" ? (
          <AiSettingsPanel
            resolvedProvider={resolvedProvider}
            settings={settingsData}
            onSave={async (nextSettings) => {
              const res = await apiFetch<{ active_resolved_provider: string }>(
                "/api/admin/settings",
                {
                  method: "PATCH",
                  body: JSON.stringify({ settings: nextSettings }),
                }
              );
              setResolvedProvider(res.active_resolved_provider);
              notify("Đã lưu cấu hình AI Provider & VietQR.");
              await loadAll();
            }}
          />
        ) : (
          <LogsAndCompliancePanel
            aiLogs={aiLogs}
            auditLogs={auditLogs}
            onRunPurge={async () => {
              const res = await apiFetch<{ message: string }>(
                "/api/admin/compliance/purge-expired",
                { method: "POST" }
              );
              notify(res.message);
              await loadAll();
            }}
          />
        )}
      </div>
    </AppShell>
  );
}

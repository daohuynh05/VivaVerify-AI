"use client";

import * as React from "react";
import { Building2, Plus, Search } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { formatVnd, getRoleLabel } from "@/lib/api";
import type { AdminOrganization, AdminUserItem } from "@/types";

export interface OrgAndUserManagerProps {
  currentAdminId?: number;
  organizations: AdminOrganization[];
  users: AdminUserItem[];
  onCreateOrg: (payload: {
    name: string;
    org_type: string;
    verified_quota_total: number;
    monthly_fee_vnd: number;
  }) => Promise<void>;
  onToggleOrg: (org: AdminOrganization) => Promise<void>;
  onToggleUserActive: (u: AdminUserItem) => Promise<void>;
  onGrantUserPro: (u: AdminUserItem) => Promise<void>;
}

export function OrgAndUserManager({
  currentAdminId,
  organizations,
  users,
  onCreateOrg,
  onToggleOrg,
  onToggleUserActive,
  onGrantUserPro,
}: OrgAndUserManagerProps) {
  const [orgName, setOrgName] = React.useState("");
  const [orgType, setOrgType] = React.useState("edu_university");
  const [orgQuota, setOrgQuota] = React.useState(500);
  const [orgFee, setOrgFee] = React.useState(15000000);
  const [creating, setCreating] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const filteredUsers = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization_name.toLowerCase().includes(q)
    );
  }, [users, query]);

  const submitOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    setCreating(true);
    try {
      await onCreateOrg({
        name: orgName.trim(),
        org_type: orgType,
        verified_quota_total: orgQuota,
        monthly_fee_vnd: orgFee,
      });
      setOrgName("");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Organizations */}
      <Card padding="md">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Building2 className="h-4 w-4 text-brand" aria-hidden="true" />
          <h2 className="text-base font-semibold text-ink-primary">
            Quản lý Tổ chức / Multi-tenant ({organizations.length})
          </h2>
        </div>

        <form
          onSubmit={(e) => void submitOrg(e)}
          className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-canvas p-4 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Tên trường đại học / doanh nghiệp mới"
            className="min-h-[42px] rounded-lg border border-slate-300 bg-surface px-3 text-sm sm:col-span-4 focus:border-brand focus:outline-none"
          />
          <select
            value={orgType}
            onChange={(e) => setOrgType(e.target.value)}
            className="min-h-[42px] rounded-lg border border-slate-300 bg-surface px-3 text-sm sm:col-span-3 focus:border-brand focus:outline-none"
          >
            <option value="edu_university">Đại học (B2B Edu)</option>
            <option value="hr_enterprise">Doanh nghiệp HR</option>
          </select>
          <input
            type="number"
            min={0}
            value={orgQuota}
            onChange={(e) => setOrgQuota(Number(e.target.value))}
            aria-label="Hạn mức lượt Verified"
            className="min-h-[42px] rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm sm:col-span-2 focus:border-brand focus:outline-none"
          />
          <input
            type="number"
            min={0}
            step={500000}
            value={orgFee}
            onChange={(e) => setOrgFee(Number(e.target.value))}
            aria-label="Phí tháng VNĐ"
            className="min-h-[42px] rounded-lg border border-slate-300 bg-surface px-3 font-mono text-sm sm:col-span-2 focus:border-brand focus:outline-none"
          />
          <Button type="submit" loading={creating} className="sm:col-span-1">
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                <th className="px-4 py-2.5">Tổ chức</th>
                <th className="px-4 py-2.5">Gói</th>
                <th className="px-4 py-2.5">Quota Verified</th>
                <th className="px-4 py-2.5">MRR</th>
                <th className="px-4 py-2.5">Users</th>
                <th className="px-4 py-2.5 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {organizations.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-primary">{o.name}</p>
                    <p className="font-mono text-xs text-ink-muted">{o.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">{o.plan_name}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-ink-primary">
                    {o.verified_quota_used} / {o.verified_quota_total}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-ink-primary">
                    {formatVnd(o.monthly_fee_vnd)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">{o.user_count}</td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant={o.is_active ? "secondary" : "verified"}
                      size="sm"
                      onClick={() => void onToggleOrg(o)}
                    >
                      {o.is_active ? "Đang bật · Tạm dừng" : "Đang khóa · Mở lại"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Users */}
      <Card padding="none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-ink-primary">
            Quản lý Người dùng ({filteredUsers.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên, email, tổ chức..."
              className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-canvas pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                <th className="px-5 py-3">Người dùng</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Tổ chức</th>
                <th className="px-4 py-3">Quota (M / V)</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentAdminId;
                return (
                  <tr key={u.id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink-primary">
                        {u.full_name} {u.is_pro && <Badge tone="brand">Pro</Badge>}
                      </p>
                      <p className="font-mono text-xs text-ink-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-ink-secondary">
                      {getRoleLabel(u.role)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {u.organization_name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      {u.mock_quota_remaining} / {u.verified_quota_remaining}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={u.is_active ? "verified" : "danger"}>
                        {u.is_active ? "Hoạt động" : "Đã khóa"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void onGrantUserPro(u)}
                        >
                          +5 Verified / Pro
                        </Button>
                        <Button
                          variant={u.is_active ? "danger" : "verified"}
                          size="sm"
                          disabled={isSelf && u.is_active}
                          title={isSelf ? "Không thể tự khóa tài khoản của chính mình" : undefined}
                          onClick={() => void onToggleUserActive(u)}
                        >
                          {u.is_active ? "Khóa" : "Mở khóa"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

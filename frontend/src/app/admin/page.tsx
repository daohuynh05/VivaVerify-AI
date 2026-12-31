"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { apiFetch, formatVnd, getStoredUser } from "@/lib/api";
import {
  TrendingUp,
  Building2,
  Users,
  CreditCard,
  Cpu,
  Activity,
  CheckCircle2,
  XCircle,
  Plus,
  Lock,
  Unlock,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";

type AdminTab = "transactions" | "orgs" | "users" | "settings" | "logs";

export default function SuperAdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("transactions");
  const [overview, setOverview] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [settingsData, setSettingsData] = useState<Record<string, string>>({});
  const [resolvedProvider, setResolvedProvider] = useState<string>("fallback");
  const [aiLogs, setAiLogs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // New Org Form
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgType, setNewOrgType] = useState("edu_university");
  const [newOrgQuota, setNewOrgQuota] = useState(1000);
  const [newOrgFee, setNewOrgFee] = useState(15000000);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = async () => {
    try {
      const [ov, txs, os, us, st, al, aud] = await Promise.all([
        apiFetch("/api/admin/overview"),
        apiFetch<any[]>("/api/admin/transactions"),
        apiFetch<any[]>("/api/admin/organizations"),
        apiFetch<any[]>("/api/admin/users"),
        apiFetch<any>("/api/admin/settings"),
        apiFetch<any[]>("/api/admin/ai-logs"),
        apiFetch<any[]>("/api/admin/audit-logs"),
      ]);
      setOverview(ov);
      setTransactions(txs);
      setOrgs(os);
      setUsers(us);
      setSettingsData(st.settings || {});
      setResolvedProvider(st.active_resolved_provider || "fallback");
      setAiLogs(al);
      setAuditLogs(aud);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const u = getStoredUser();
    if (!u || u.role !== "super_admin") {
      router.push("/login");
      return;
    }
    loadAll();
  }, []);

  const handleTxAction = async (txId: number, action: "approve" | "reject") => {
    await apiFetch(`/api/admin/transactions/${txId}/${action}`, { method: "POST" });
    notify(
      action === "approve"
        ? "Đã duyệt thanh toán & kích hoạt hạn mức cho khách hàng!"
        : "Đã từ chối giao dịch."
    );
    await loadAll();
  };

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    await apiFetch("/api/admin/organizations", {
      method: "POST",
      body: JSON.stringify({
        name: newOrgName,
        org_type: newOrgType,
        plan_name: newOrgType === "hr_enterprise" ? "HR Enterprise Pack" : "Campus License",
        verified_quota_total: Number(newOrgQuota),
        monthly_fee_vnd: Number(newOrgFee),
        is_active: true,
      }),
    });
    setNewOrgName("");
    notify("Đã tạo Tổ chức / Tenant mới thành công!");
    await loadAll();
  };

  const handleToggleOrg = async (o: any) => {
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
    notify(`Đã ${o.is_active ? "tạm dừng" : "kích hoạt lại"} tổ chức ${o.name}`);
    await loadAll();
  };

  const handleToggleUser = async (u: any) => {
    await apiFetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !u.is_active }),
    });
    notify(`Đã ${u.is_active ? "khóa" : "mở khóa"} tài khoản ${u.email}`);
    await loadAll();
  };

  const handleGrantPro = async (u: any) => {
    await apiFetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        is_pro: !u.is_pro,
        verified_quota_remaining: u.verified_quota_remaining + 5,
      }),
    });
    notify(`Đã cập nhật trạng thái Pro & +5 lượt Verified cho ${u.full_name}`);
    await loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({ settings: settingsData }),
    });
    setResolvedProvider(res.active_resolved_provider);
    notify("Đã lưu cấu hình AI Provider & Thanh toán VietQR!");
    await loadAll();
  };

  const handleCompliancePurge = async () => {
    const res = await apiFetch("/api/admin/compliance/purge-expired", {
      method: "POST",
    });
    notify(res.message);
    await loadAll();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
              SUPER ADMIN CONTROL TOWER • MULTI-TENANT SAAS
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              Trung tâm Giám sát Doanh thu, Lợi nhuận &amp; Vận hành VivaVerify AI
            </h1>
          </div>
          <button
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Làm mới số liệu
          </button>
        </div>

        {toast && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            ✓ {toast}
          </div>
        )}

        {/* Executive KPI Cards */}
        {overview && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Tổng Doanh thu Thực thu</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-vnpt-700">
                {formatVnd(overview.revenue.total_paid_vnd)}
              </p>
              <p className="mt-1 text-[11px] text-amber-700 font-semibold">
                Chờ duyệt VietQR: {formatVnd(overview.revenue.pending_vnd)} (
                {overview.usage.pending_transactions_count} đơn)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Biên Lợi nhuận Gộp (Gross Margin)</span>
                <CreditCard className="h-4 w-4 text-vnpt-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-600">
                {overview.revenue.gross_margin_pct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Chi phí Token AI: <strong>{formatVnd(overview.revenue.ai_api_cost_vnd)}</strong> • MRR:{" "}
                {formatVnd(overview.revenue.mrr_vnd)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Tổ chức &amp; Người dùng</span>
                <Building2 className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {overview.usage.active_organizations}/{overview.usage.total_organizations} Tenant
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {overview.usage.total_users} tài khoản ({overview.usage.pro_users} Pro) •{" "}
                {overview.usage.total_viva_sessions} phiên Viva
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Sức khỏe AI &amp; Chống Ảo giác</span>
                <Cpu className="h-4 w-4 text-purple-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-purple-700 uppercase">
                {overview.active_ai_provider}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Citation: <strong>{overview.ai_health.citation_faithfulness_pct}%</strong> • Latency:{" "}
                <strong>{overview.ai_health.avg_latency_ms}ms</strong>
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "transactions", label: "Giao dịch & Duyệt VietQR", icon: CreditCard },
            { id: "orgs", label: "Tổ chức & Hạn mức (B2B)", icon: Building2 },
            { id: "users", label: "Người dùng & Phân quyền", icon: Users },
            { id: "settings", label: "AI Provider & Thanh toán", icon: Cpu },
            { id: "logs", label: "AI Telemetry & Audit Logs", icon: Activity },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-vnpt-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading && <p className="text-sm text-slate-500">Đang tải dữ liệu quản trị...</p>}

        {/* TAB 1: TRANSACTIONS & VIETQR APPROVAL */}
        {!loading && tab === "transactions" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Quản lý Hóa đơn &amp; Phê duyệt Chuyển khoản VietQR ({transactions.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5">Mã CK</th>
                    <th className="py-2.5">Khách hàng / Tổ chức</th>
                    <th className="py-2.5">Gói cước</th>
                    <th className="py-2.5">Số tiền</th>
                    <th className="py-2.5">Trạng thái</th>
                    <th className="py-2.5 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="py-3 font-mono font-bold text-slate-900">{t.transfer_code}</td>
                      <td className="py-3">
                        <p className="font-bold text-slate-800">{t.user_name}</p>
                        <p className="text-[11px] text-slate-500">{t.organization_name}</p>
                      </td>
                      <td className="py-3 text-slate-700">{t.plan_name}</td>
                      <td className="py-3 font-extrabold text-vnpt-700">{formatVnd(t.amount_vnd)}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            t.status === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : t.status === "rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2">
                        {t.status === "pending" ? (
                          <>
                            <button
                              onClick={() => handleTxAction(t.id, "approve")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Duyệt
                            </button>
                            <button
                              onClick={() => handleTxAction(t.id, "reject")}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Hủy
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-400">Đã xử lý</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-TENANT ORGANIZATIONS */}
        {!loading && tab === "orgs" && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateOrg}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm grid gap-3 md:grid-cols-5 items-end"
            >
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tên Trường Đại học / Doanh nghiệp mới
                </label>
                <input
                  required
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="VD: ĐH Bách Khoa Hà Nội (HUST)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Loại hình</label>
                <select
                  value={newOrgType}
                  onChange={(e) => setNewOrgType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value="edu_university">Trường ĐH / Khoa</option>
                  <option value="hr_enterprise">Doanh nghiệp HR Tech</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Hạn mức Verified</label>
                <input
                  type="number"
                  value={newOrgQuota}
                  onChange={(e) => setNewOrgQuota(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-vnpt-600 px-4 py-2 text-xs font-bold text-white hover:bg-vnpt-700"
              >
                <Plus className="h-4 w-4" /> Thêm Tenant
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5">Tổ chức / Tenant</th>
                    <th className="py-2.5">Gói cước</th>
                    <th className="py-2.5">Tiêu thụ Quota Verified</th>
                    <th className="py-2.5">MRR / Tháng</th>
                    <th className="py-2.5">Trạng thái</th>
                    <th className="py-2.5 text-right">Kiểm soát</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orgs.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3">
                        <p className="font-bold text-slate-900">{o.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {o.org_type} • {o.user_count} users
                        </p>
                      </td>
                      <td className="py-3 font-semibold text-slate-700">{o.plan_name}</td>
                      <td className="py-3">
                        <span className="font-bold text-vnpt-700">
                          {o.verified_quota_used} / {o.verified_quota_total}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-emerald-700">{formatVnd(o.monthly_fee_vnd)}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            o.is_active ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {o.is_active ? "Hoạt động" : "Tạm dừng"}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleToggleOrg(o)}
                          className="rounded-lg border border-slate-300 px-3 py-1 font-semibold hover:bg-slate-100"
                        >
                          {o.is_active ? "Tạm dừng" : "Kích hoạt"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: USERS & RBAC */}
        {!loading && tab === "users" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5">Người dùng</th>
                  <th className="py-2.5">Vai trò</th>
                  <th className="py-2.5">Tổ chức</th>
                  <th className="py-2.5">Quota (Mock / Verified)</th>
                  <th className="py-2.5 text-right">Quản lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3">
                      <p className="font-bold text-slate-900">
                        {u.full_name}{" "}
                        {u.is_pro && (
                          <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                            PRO
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 uppercase font-bold text-vnpt-700">{u.role}</td>
                    <td className="py-3 text-slate-600">{u.organization_name}</td>
                    <td className="py-3 font-semibold">
                      {u.mock_quota_remaining} / {u.verified_quota_remaining}
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => handleGrantPro(u)}
                        className="rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-800 hover:bg-amber-100"
                      >
                        +5 Verified / Pro
                      </button>
                      <button
                        onClick={() => handleToggleUser(u)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${
                          u.is_active
                            ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {u.is_active ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                        {u.is_active ? "Khóa" : "Mở"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: AI ADAPTER SWITCHER & VIETQR SETTINGS */}
        {!loading && tab === "settings" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Cấu hình AI Provider Adapter &amp; Tài khoản Nhận tiền VietQR
                </h2>
                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                  Đang chạy: {resolvedProvider.toUpperCase()}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nhà cung cấp AI ưu tiên (AI_PROVIDER)
                  </label>
                  <select
                    value={settingsData.ai_provider || "auto"}
                    onChange={(e) =>
                      setSettingsData({ ...settingsData, ai_provider: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="auto">Auto (Gemini → OpenAI → VNPT → Fallback)</option>
                    <option value="gemini">Google Gemini API (Khuyên dùng thương mại nhanh)</option>
                    <option value="openai">OpenAI API (GPT-4o-mini)</option>
                    <option value="vnpt">VNPT AI Sovereign (SmartBot / SmartReader)</option>
                    <option value="fallback">Local Deterministic Socratic Fallback (0đ Token)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Model Gemini
                  </label>
                  <input
                    value={settingsData.gemini_model || "gemini-2.5-flash"}
                    onChange={(e) =>
                      setSettingsData({ ...settingsData, gemini_model: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ngân hàng VietQR (Mã BIN/ShortName)
                  </label>
                  <input
                    value={settingsData.vietqr_bank_id || "MB"}
                    onChange={(e) =>
                      setSettingsData({ ...settingsData, vietqr_bank_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Số tài khoản nhận tiền doanh thu
                  </label>
                  <input
                    value={settingsData.vietqr_account_no || ""}
                    onChange={(e) =>
                      setSettingsData({ ...settingsData, vietqr_account_no: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tên chủ tài khoản ngân hàng
                  </label>
                  <input
                    value={settingsData.vietqr_account_name || ""}
                    onChange={(e) =>
                      setSettingsData({ ...settingsData, vietqr_account_name: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-vnpt-600 px-6 py-3 text-sm font-bold text-white hover:bg-vnpt-700"
              >
                Lưu Cấu hình Hệ thống
              </button>
            </form>

            {/* ND 13/2023/ND-CP Governance Box */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 h-fit">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-vnpt-600" />
                Tuân thủ Nghị định 13/2023/NĐ-CP
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tự động hủy văn bản bài nộp thô và khung hình sinh trắc quá hạn lưu trữ (mặc định{" "}
                <strong>{settingsData.retention_days || 30} ngày</strong>) nhưng vẫn bảo toàn Chứng thư Proof Card đã mã hóa.
              </p>
              <button
                type="button"
                onClick={handleCompliancePurge}
                className="w-full rounded-xl border border-rose-300 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                Chạy Quét &amp; Hủy Dữ liệu Quá hạn Ngay
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: AI LOGS & AUDIT TRAIL */}
        {!loading && tab === "logs" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Nhật ký Gọi AI API &amp; Chi phí Token ({aiLogs.length})
              </h3>
              <div className="space-y-2 max-h-[420px] overflow-y-auto text-xs">
                {aiLogs.map((l) => (
                  <div key={l.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3 flex justify-between">
                    <div>
                      <span className="font-bold uppercase text-vnpt-700">{l.provider}</span> •{" "}
                      <span className="font-mono">{l.operation}</span>
                      <p className="text-[11px] text-slate-500">
                        In: {l.input_tokens} / Out: {l.output_tokens} tok • {l.latency_ms}ms
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-700">{l.estimated_cost_vnd} ₫</p>
                      <p className="text-[10px] text-slate-500">
                        {l.citation_valid ? "✓ Citation OK" : "⚠ Fallback"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Nhật ký Kiểm toán Quản trị (Audit Logs)
              </h3>
              <div className="space-y-2 max-h-[420px] overflow-y-auto text-xs">
                {auditLogs.map((a) => (
                  <div key={a.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{a.action}</span>
                      <span className="text-[10px] text-slate-400">{a.target_type} #{a.target_id}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 break-all">{a.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

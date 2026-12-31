"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { apiFetch, formatVnd, getStoredUser } from "@/lib/api";
import {
  CreditCard,
  CheckCircle2,
  QrCode,
  Building2,
  GraduationCap,
  Briefcase,
  Clock,
  ShieldCheck,
} from "lucide-react";

export default function BillingPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<any[]>([]);
  const [txs, setTxs] = useState<any[]>([]);
  const [activeInvoice, setActiveInvoice] = useState<any>(null);
  const [qrLoaded, setQrLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creatingId, setCreatingId] = useState<number | null>(null);
  const [segmentFilter, setSegmentFilter] = useState<string>("all");

  const loadData = async () => {
    try {
      const p = await apiFetch<any[]>("/api/billing/plans");
      setPlans(p);
      if (getStoredUser()) {
        const myTxs = await apiFetch<any[]>("/api/billing/my-transactions");
        setTxs(myTxs);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckout = async (planId: number) => {
    if (!getStoredUser()) {
      router.push("/login");
      return;
    }
    setCreatingId(planId);
    try {
      const invoice = await apiFetch("/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ plan_id: planId, payment_method: "vietqr" }),
      });
      setQrLoaded(false);
      setActiveInvoice(invoice);
      await loadData();
    } finally {
      setCreatingId(null);
    }
  };

  const segmentMeta: Record<string, { label: string; icon: any; cls: string }> = {
    b2c_student: {
      label: "B2C Sinh viên / Ứng viên",
      icon: GraduationCap,
      cls: "bg-emerald-50 text-emerald-700",
    },
    b2b_hr: {
      label: "B2B HR Tech Doanh nghiệp",
      icon: Briefcase,
      cls: "bg-amber-50 text-amber-700",
    },
    b2b_edu: {
      label: "B2B Trường Đại học / Khoa",
      icon: Building2,
      cls: "bg-blue-50 text-vnpt-700",
    },
  };

  const filteredPlans =
    segmentFilter === "all"
      ? plans
      : plans.filter((p) => p.segment === segmentFilter);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-vnpt-50 px-3 py-1 text-xs font-bold text-vnpt-700">
              <CreditCard className="h-3.5 w-3.5" /> Thanh toán VietQR Tự động • Kích hoạt tức thì
            </span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              Bảng giá &amp; Gói cước Thương mại VivaVerify AI
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Hỗ trợ đủ 3 mô hình kiếm tiền: Sinh viên Pro (B2C), Doanh nghiệp HR Tech (Pay-per-use) và Bản quyền Trường/Khoa (B2B ARR).
            </p>
          </div>

          <div className="flex gap-1.5 rounded-xl bg-white p-1 border border-slate-200">
            {[
              { id: "all", label: "Tất cả" },
              { id: "b2c_student", label: "B2C Sinh viên" },
              { id: "b2b_hr", label: "B2B HR Tech" },
              { id: "b2b_edu", label: "B2B Đại học" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSegmentFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  segmentFilter === tab.id
                    ? "bg-vnpt-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active VietQR Payment Modal / Banner */}
        {activeInvoice && (
          <div className="rounded-2xl border-2 border-vnpt-600 bg-white p-6 shadow-xl grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl bg-slate-50 p-4 border border-slate-200 min-h-[300px]">
              {!qrLoaded && (
                <div className="w-60 h-64 rounded-lg bg-slate-200 animate-pulse flex items-center justify-center text-xs text-slate-500">
                  Đang tạo mã VietQR...
                </div>
              )}
              <img
                src={activeInvoice.vietqr_url}
                alt="VietQR Payment"
                onLoad={() => setQrLoaded(true)}
                className={`w-60 h-auto rounded-lg shadow-sm ${qrLoaded ? "block" : "hidden"}`}
              />
              <p className="mt-2 text-[11px] text-slate-500 text-center">
                Quét bằng ứng dụng Ngân hàng / MoMo / VNPay bất kỳ
              </p>
            </div>
            <div className="md:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  <QrCode className="h-3.5 w-3.5" /> Chờ xác nhận thanh toán
                </span>
                <button
                  onClick={() => setActiveInvoice(null)}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Đóng
                </button>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {activeInvoice.plan_name}
              </h2>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs border border-slate-200">
                <div>
                  <p className="text-slate-500">Số tiền chuyển khoản</p>
                  <p className="text-lg font-extrabold text-vnpt-700">
                    {formatVnd(activeInvoice.amount_vnd)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Nội dung chuyển khoản (Bắt buộc)</p>
                  <p className="text-lg font-mono font-extrabold text-emerald-700">
                    {activeInvoice.transfer_code}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Ngân hàng / Số TK</p>
                  <p className="font-bold text-slate-900">
                    {activeInvoice.bank_id} — {activeInvoice.account_no}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Chủ tài khoản</p>
                  <p className="font-bold text-slate-900">
                    {activeInvoice.account_name}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                Sau khi chuyển khoản, Webhook SePay hoặc Super Admin sẽ kích hoạt gói Pro / hạn mức Verified Viva của bạn ngay lập tức.
              </p>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Đang tải bảng giá...</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPlans.map((plan) => {
              const meta = segmentMeta[plan.segment] || segmentMeta.b2c_student;
              const Icon = meta.icon;
              return (
                <div
                  key={plan.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition"
                >
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${meta.cls}`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {meta.label}
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                      {plan.name}
                    </h3>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold text-vnpt-700">
                        {formatVnd(plan.price_vnd)}
                      </span>
                      <span className="text-xs text-slate-500">
                        / {plan.billing_cycle}
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2 text-[11px] font-semibold">
                      <span className="rounded bg-blue-50 px-2 py-1 text-vnpt-700">
                        +{plan.verified_quota_grant} Verified Viva
                      </span>
                      <span className="rounded bg-amber-50 px-2 py-1 text-amber-800">
                        +{plan.mock_quota_grant} Mock Viva
                      </span>
                    </div>
                    <ul className="mt-5 space-y-2 text-xs text-slate-600">
                      {(plan.features || []).map((f: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleCheckout(plan.id)}
                    disabled={creatingId === plan.id}
                    className="mt-6 w-full rounded-xl bg-vnpt-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-vnpt-700 disabled:opacity-50 transition"
                  >
                    {creatingId === plan.id
                      ? "Đang tạo mã VietQR..."
                      : "Tạo hóa đơn VietQR & Thanh toán"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* My Transactions History */}
        {txs.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-vnpt-600" />
              Lịch sử Giao dịch của bạn ({txs.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5">Mã chuyển khoản</th>
                    <th className="py-2.5">Gói cước</th>
                    <th className="py-2.5">Số tiền</th>
                    <th className="py-2.5">Trạng thái</th>
                    <th className="py-2.5 text-right">QR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {txs.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3 font-mono font-bold text-slate-900">
                        {t.transfer_code}
                      </td>
                      <td className="py-3 text-slate-700">{t.plan_name}</td>
                      <td className="py-3 font-bold text-vnpt-700">
                        {formatVnd(t.amount_vnd)}
                      </td>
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
                          {t.status === "paid"
                            ? "Đã thanh toán"
                            : t.status === "rejected"
                            ? "Từ chối"
                            : "Chờ duyệt"}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {t.status === "pending" && (
                          <button
                            onClick={() => {
                              setQrLoaded(false);
                              setActiveInvoice({
                                plan_name: t.plan_name,
                                amount_vnd: t.amount_vnd,
                                transfer_code: t.transfer_code,
                                vietqr_url: t.vietqr_url,
                                bank_id: t.bank_id || "MB",
                                account_no: t.account_no || "0388999988",
                                account_name: t.account_name || "CONG TY CO PHAN VIVAVERIFY AI",
                              });
                            }}
                            className="text-vnpt-600 font-bold hover:underline"
                          >
                            Mở mã QR
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

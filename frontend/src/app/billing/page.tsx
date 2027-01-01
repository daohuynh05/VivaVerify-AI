"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  GraduationCap,
  QrCode,
  Receipt,
  School,
  ShieldCheck,
} from "lucide-react";
import {
  CheckoutQrModal,
  type InvoiceModalData,
} from "@/components/billing/CheckoutQrModal";
import { AppShell } from "@/components/layout/AppShell";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { SpotlightCard } from "@/components/motion";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  RadixTabs,
  RadixTabsList,
  RadixTabsTrigger,
  Skeleton,
} from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch, ApiError, formatDateVi, formatVnd } from "@/lib/api";
import { cn } from "@/lib/cn";
import type {
  CheckoutResponse,
  PricingPlanItem,
  TransactionItem,
} from "@/types";

type SegmentTab = "all" | "b2c_student" | "b2b_edu" | "b2b_hr";

export default function BillingPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser, logout } = useAuth({
    redirectIfUnauthenticated: false,
  });

  const [plans, setPlans] = React.useState<PricingPlanItem[]>([]);
  const [txs, setTxs] = React.useState<TransactionItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [segment, setSegment] = React.useState<SegmentTab>("all");
  const [creatingPlanId, setCreatingPlanId] = React.useState<number | null>(
    null
  );
  const [activeInvoice, setActiveInvoice] =
    React.useState<InvoiceModalData | null>(null);
  const [error, setError] = React.useState("");

  const userId = user?.id;
  const loadBilling = React.useCallback(async () => {
    setError("");
    try {
      const planList = await apiFetch<PricingPlanItem[]>("/api/billing/plans");
      setPlans(planList);
      if (userId) {
        const myTx = await apiFetch<TransactionItem[]>(
          "/api/billing/my-transactions"
        );
        setTxs(myTx);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : "Không tải được bảng giá gói cước."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  React.useEffect(() => {
    if (!authLoading) {
      void loadBilling();
    }
  }, [authLoading, loadBilling]);

  const handleCheckout = async (planId: number) => {
    if (!user) {
      router.push("/login?mode=register");
      return;
    }
    setError("");
    setCreatingPlanId(planId);
    try {
      const inv = await apiFetch<CheckoutResponse>("/api/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ plan_id: planId, payment_method: "vietqr" }),
      });
      setActiveInvoice(inv);
      void loadBilling();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Không tạo được hóa đơn VietQR."
      );
    } finally {
      setCreatingPlanId(null);
    }
  };

  const visiblePlans =
    segment === "all" ? plans : plans.filter((p) => p.segment === segment);

  const content = (
    <div className="mx-auto max-w-[1120px] space-y-8">
      {/* Centered Hero matching Thanh toán.png 1:1 */}
      <section className="text-center">
        <Badge tone="mint">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Bảng giá theo nhu cầu
        </Badge>
        <h1 className="mt-4 text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-tight tracking-[-0.06em] text-ink">
          Chọn gói phù hợp
        </h1>
        <p className="mx-auto mt-3 max-w-[560px] text-sm leading-relaxed text-ink-muted">
          Từ luyện tập cá nhân đến đánh giá theo học phần đại học hoặc vị trí tuyển dụng kỹ thuật. Chuyển khoản VietQR tự động cộng lượt.
        </p>
      </section>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex w-full justify-center overflow-hidden">
        <RadixTabs
          value={segment}
          onValueChange={(v) => setSegment(v as SegmentTab)}
          className="max-w-full"
        >
          <RadixTabsList variant="pills" aria-label="Phân khúc gói cước">
            <RadixTabsTrigger value="all" variant="pills">
              Tất cả ({plans.length})
            </RadixTabsTrigger>
            <RadixTabsTrigger value="b2c_student" variant="pills">
              Sinh viên
            </RadixTabsTrigger>
            <RadixTabsTrigger value="b2b_edu" variant="pills">
              Đại học
            </RadixTabsTrigger>
            <RadixTabsTrigger value="b2b_hr" variant="pills">
              Tuyển dụng
            </RadixTabsTrigger>
          </RadixTabsList>
        </RadixTabs>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : visiblePlans.length === 0 ? (
        <EmptyState
          title="Chưa có gói cước trong phân khúc này"
          description="Chuyển sang tab Tất cả để xem đầy đủ các lựa chọn."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visiblePlans.map((plan, idx) => {
            const Icon =
              plan.segment === "b2c_student"
                ? GraduationCap
                : plan.segment === "b2b_edu"
                ? School
                : Building2;
            const highlighted = idx % 2 === 1;
            const spotTone =
              plan.segment === "b2c_student"
                ? ("sky" as const)
                : plan.segment === "b2b_edu"
                ? ("mint" as const)
                : ("moss" as const);
            return (
              <SpotlightCard
                key={plan.id}
                tone={spotTone}
                beam={highlighted}
                className={cn(
                  "rounded-[24px] border p-6 sm:p-7",
                  highlighted
                    ? "border-[#c9d5c2] bg-[#edf1e8]"
                    : "border-line bg-paper"
                )}
              >
                <article className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-moss transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    <Badge
                      tone={plan.segment === "b2c_student" ? "sky" : "mint"}
                    >
                      {plan.segment === "b2c_student"
                        ? "Sinh viên B2C"
                        : plan.segment === "b2b_edu"
                        ? "Đại học B2B"
                        : "HR Tech B2B"}
                    </Badge>
                  </div>

                  <h2 className="mt-4 text-xl font-bold tracking-tight text-ink">
                    {plan.name}
                  </h2>
                  <div className="mt-2">
                    <p className="font-mono text-[30px] font-semibold tracking-tight tabular-nums text-ink">
                      {formatVnd(plan.price_vnd)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Chu kỳ: {plan.billing_cycle} · Mã gói{" "}
                      <span className="font-mono">{plan.code}</span>
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm text-ink">
                    {plan.verified_quota_grant > 0 && (
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                        <span>
                          Cấp{" "}
                          <strong>{plan.verified_quota_grant}</strong> lượt
                          Verified Viva
                        </span>
                      </li>
                    )}
                    {plan.mock_quota_grant > 0 && (
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                        <span>
                          Cấp{" "}
                          <strong>
                            {plan.mock_quota_grant >= 999
                              ? "Không giới hạn"
                              : plan.mock_quota_grant}
                          </strong>{" "}
                          lượt Mock Viva
                        </span>
                      </li>
                    )}
                    {plan.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-start gap-2 text-ink-muted"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={highlighted ? "primary" : "secondary"}
                  className={cn("mt-6 w-full", highlighted && "vv-sheen")}
                  loading={creatingPlanId === plan.id}
                  onClick={() => void handleCheckout(plan.id)}
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  {user ? "Tạo mã VietQR thanh toán" : "Đăng nhập để đăng ký"}
                </Button>
                </article>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {user && (
        <Card variant="default" padding="none" className="overflow-hidden">
          <div className="border-b border-line bg-[#f7f6f0] px-6 py-4">
            <h2 className="text-base font-bold text-ink">
              Lịch sử giao dịch của tôi
            </h2>
          </div>

          {txs.length === 0 ? (
            <div className="p-6">
              <EmptyState
                className="border-0 bg-transparent py-6"
                icon={<Receipt className="h-5 w-5" />}
                title="Chưa có giao dịch nào"
                description="Chọn gói cước phù hợp phía trên để tạo mã chuyển khoản VietQR."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead className="bg-[#efede4] text-xs font-semibold text-ink-muted">
                  <tr>
                    <th className="px-5 py-3">Mã CK</th>
                    <th className="px-4 py-3">Gói cước</th>
                    <th className="px-4 py-3">Số tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Thời gian</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {txs.map((t) => (
                    <tr key={t.id} className="hover:bg-[#f6f4ed]">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-ink">
                        {t.transfer_code}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">
                        {t.plan_name}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-ink">
                        {formatVnd(t.amount_vnd)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          tone={
                            t.status === "paid"
                              ? "mint"
                              : t.status === "rejected"
                              ? "rose"
                              : "peach"
                          }
                        >
                          {t.status === "paid"
                            ? "Đã thanh toán"
                            : t.status === "rejected"
                            ? "Từ chối"
                            : "Chờ thanh toán"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        {formatDateVi(t.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {t.status === "pending" && t.vietqr_url && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              setActiveInvoice({
                                plan_name: t.plan_name,
                                amount_vnd: t.amount_vnd,
                                transfer_code: t.transfer_code,
                                bank_id: t.bank_id || "",
                                account_no: t.account_no || "",
                                account_name: t.account_name || "",
                                vietqr_url: t.vietqr_url || "",
                              })
                            }
                          >
                            Mở lại mã QR
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <CheckoutQrModal
        invoice={activeInvoice}
        onClose={() => setActiveInvoice(null)}
        onCheckStatus={() => {
          void loadBilling();
          void refreshUser();
        }}
      />
    </div>
  );

  if (user) {
    return (
      <AppShell user={user} onLogout={logout}>
        {content}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main className="px-4 py-10 sm:px-6">{content}</main>
    </div>
  );
}

"use client";

import * as React from "react";
import { CheckCircle2, Receipt, XCircle } from "lucide-react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { formatDateVi, formatVnd } from "@/lib/api";
import type { TransactionItem } from "@/types";

export interface TransactionApprovalsProps {
  transactions: TransactionItem[];
  busyId: number | null;
  onApprove: (txId: number) => void;
  onReject: (txId: number) => void;
}

export function TransactionApprovals({
  transactions,
  busyId,
  onApprove,
  onReject,
}: TransactionApprovalsProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="h-5 w-5" />}
        title="Chưa có giao dịch nào"
        description="Các giao dịch VietQR từ người dùng và tổ chức sẽ xuất hiện tại đây."
      />
    );
  }

  return (
    <Card padding="none">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-subtle text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <th className="px-5 py-3">Mã CK</th>
              <th className="px-4 py-3">Người thanh toán</th>
              <th className="px-4 py-3">Gói cước</th>
              <th className="px-4 py-3">Số tiền</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày tạo</th>
              <th className="px-5 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {transactions.map((t) => {
              const isPending = t.status === "pending";
              const busy = busyId === t.id;
              return (
                <tr key={t.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-ink-primary">
                    {t.transfer_code}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink-primary">{t.user_name || "—"}</p>
                    <p className="text-xs text-ink-muted">
                      {t.organization_name || "B2C"} · {t.user_email || ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-ink-primary">{t.plan_name}</td>
                  <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-ink-primary">
                    {formatVnd(t.amount_vnd)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      tone={
                        t.status === "paid"
                          ? "verified"
                          : t.status === "rejected"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {t.status === "paid"
                        ? "Đã duyệt"
                        : t.status === "rejected"
                        ? "Đã từ chối"
                        : "Chờ duyệt"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-muted">
                    {formatDateVi(t.created_at)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {isPending ? (
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="verified"
                          size="sm"
                          loading={busy}
                          onClick={() => onApprove(t.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Duyệt
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={busy}
                          onClick={() => onReject(t.id)}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Từ chối
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-ink-muted">Đã khóa trạng thái</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

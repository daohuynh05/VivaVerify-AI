"use client";

import * as React from "react";
import { ShieldAlert, Trash2 } from "lucide-react";
import { Badge, Button, Card, Modal } from "@/components/ui";
import { HoldToConfirmButton } from "@/components/motion";
import { formatDateVi, formatVnd } from "@/lib/api";
import type { AIUsageLogItem, AuditLogItem } from "@/types";

export interface LogsAndCompliancePanelProps {
  aiLogs: AIUsageLogItem[];
  auditLogs: AuditLogItem[];
  onRunPurge: () => Promise<void>;
}

export function LogsAndCompliancePanel({
  aiLogs,
  auditLogs,
  onRunPurge,
}: LogsAndCompliancePanelProps) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [purging, setPurging] = React.useState(false);

  const handleConfirmPurge = async () => {
    setPurging(true);
    try {
      await onRunPurge();
      setConfirmOpen(false);
    } finally {
      setPurging(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="md" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-ink-primary">
            <ShieldAlert className="h-4 w-4 text-warning" aria-hidden="true" />
            <h2 className="text-base font-semibold">
              Tuân thủ Nghị định 13/2023/NĐ-CP — Xóa dữ liệu thô quá hạn
            </h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            Gỡ bỏ nội dung `document_text` của các phiên đã quá thời hạn lưu trữ, giữ nguyên Chứng thư đã xác thực.
          </p>
        </div>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Chạy xóa dữ liệu quá hạn
        </Button>
      </Card>

      <Card padding="none">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-ink-primary">
            Nhật ký gọi AI gần nhất ({aiLogs.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-subtle uppercase tracking-wide text-ink-secondary">
                <th className="px-4 py-2.5">Provider</th>
                <th className="px-4 py-2.5">Tác vụ</th>
                <th className="px-4 py-2.5">Tokens (In/Out)</th>
                <th className="px-4 py-2.5">Độ trễ</th>
                <th className="px-4 py-2.5">Chi phí</th>
                <th className="px-4 py-2.5">Trạng thái</th>
                <th className="px-4 py-2.5">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {aiLogs.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 font-mono font-semibold text-ink-primary">
                    {l.provider}
                  </td>
                  <td className="px-4 py-2.5 font-mono">{l.operation}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">
                    {l.input_tokens} / {l.output_tokens}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{l.latency_ms}ms</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">
                    {formatVnd(l.estimated_cost_vnd)}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={l.success ? "verified" : "danger"}>
                      {l.success ? "OK" : "Lỗi"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">{formatDateVi(l.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card padding="none">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-ink-primary">
            Audit Logs hệ thống ({auditLogs.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-subtle uppercase tracking-wide text-ink-secondary">
                <th className="px-4 py-2.5">Hành động</th>
                <th className="px-4 py-2.5">Đối tượng</th>
                <th className="px-4 py-2.5">Chi tiết</th>
                <th className="px-4 py-2.5">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {auditLogs.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-2.5 font-mono font-semibold text-ink-primary">
                    {a.action}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-ink-secondary">
                    {a.target_type}#{a.target_id ?? "—"}
                  </td>
                  <td className="max-w-xs truncate px-4 py-2.5 font-mono text-ink-muted">
                    {a.details}
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">{formatDateVi(a.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Xác nhận xóa dữ liệu thô quá hạn"
        description="Thao tác này sẽ thay thế toàn bộ document_text của các phiên quá hạn lưu trữ theo NĐ 13/2023/NĐ-CP và không thể hoàn tác."
      >
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Hủy
          </Button>
          <HoldToConfirmButton
            loading={purging}
            holdMs={1200}
            label="Giữ 1.2s để xác nhận xóa"
            holdingLabel="Đang giữ để thực thi..."
            onConfirm={handleConfirmPurge}
          />
        </div>
      </Modal>
    </div>
  );
}

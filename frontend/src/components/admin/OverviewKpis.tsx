import * as React from "react";
import { Card } from "@/components/ui";
import { formatVnd } from "@/lib/api";
import type { AdminOverview } from "@/types";

export function OverviewKpis({ overview }: { overview: AdminOverview }) {
  const topCards = [
    {
      label: "Doanh thu đã thu",
      value: formatVnd(overview.revenue.total_paid_vnd),
      sub: `Đang chờ duyệt: ${formatVnd(overview.revenue.pending_vnd)}`,
    },
    {
      label: "MRR / ARR dự phóng",
      value: formatVnd(overview.revenue.mrr_vnd),
      sub: `ARR: ${formatVnd(overview.revenue.arr_projected_vnd)}`,
    },
    {
      label: "Chi phí AI & Biên gộp",
      value: `${overview.revenue.gross_margin_pct}%`,
      sub: `Chi phí AI ước tính: ${formatVnd(overview.revenue.ai_api_cost_vnd)}`,
    },
    {
      label: "Citation hợp lệ & Độ trễ AI",
      value: `${overview.ai_health.citation_faithfulness_pct}%`,
      sub: `Trung bình ${overview.ai_health.avg_latency_ms}ms · ${overview.ai_health.total_api_calls} calls`,
    },
  ];

  const usageCards = [
    {
      label: "Tổ chức hoạt động",
      value: `${overview.usage.active_organizations} / ${overview.usage.total_organizations}`,
    },
    {
      label: "Tổng người dùng (Pro)",
      value: `${overview.usage.total_users} (${overview.usage.pro_users} Pro)`,
    },
    {
      label: "Tổng phiên vấn đáp",
      value: String(overview.usage.total_viva_sessions),
    },
    {
      label: "Tỷ lệ gắn cờ liêm chính",
      value: `${overview.ai_health.anti_cheat_flag_rate_pct}%`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {topCards.map((c) => (
          <Card key={c.label} padding="md">
            <p className="text-xs font-medium text-ink-muted">{c.label}</p>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-ink-primary">
              {c.value}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">{c.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {usageCards.map((u) => (
          <Card key={u.label} padding="sm">
            <p className="text-xs text-ink-muted">{u.label}</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-ink-primary">
              {u.value}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

import * as React from "react";
import { Flame, CheckCircle2 } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui";
import type { DiagnosisLabel, HeatmapConcept } from "@/types";

export interface MisconceptionHeatmapProps {
  breakdown: Record<DiagnosisLabel, number>;
  heatmap: HeatmapConcept[];
}

export function MisconceptionHeatmap({
  breakdown,
  heatmap,
}: MisconceptionHeatmapProps) {
  const total =
    (breakdown.genuine_mastery || 0) +
    (breakdown.cognitive_misconception || 0) +
    (breakdown.surface_ai_copy || 0);
  const maxCount = Math.max(1, ...heatmap.map((h) => h.count));

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Diagnosis Distribution */}
      <Card padding="md" className="lg:col-span-5">
        <h3 className="text-sm font-semibold text-ink-primary">
          Phân bố chẩn đoán tư duy cả lớp
        </h3>
        <div className="mt-4 space-y-3">
          {(
            [
              {
                key: "genuine_mastery" as const,
                label: "Làm chủ kiến thức thật",
                bar: "bg-verified",
                tone: "verified" as const,
              },
              {
                key: "cognitive_misconception" as const,
                label: "Tự làm — Có ngộ nhận tư duy",
                bar: "bg-warning",
                tone: "warning" as const,
              },
              {
                key: "surface_ai_copy" as const,
                label: "Cảnh báo sao chép AI rỗng",
                bar: "bg-danger",
                tone: "danger" as const,
              },
            ]
          ).map((row) => {
            const count = breakdown[row.key] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={row.key}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-primary">{row.label}</span>
                  <span className="font-mono tabular-nums text-ink-secondary">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Real Misconception Concept Heatmap */}
      <Card padding="md" className="lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-warning" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink-primary">
              Bản đồ Ngộ nhận Tập thể (Heatmap)
            </h3>
          </div>
          <span className="text-xs text-ink-muted">Nhóm theo khái niệm chẩn đoán</span>
        </div>

        {heatmap.length === 0 ? (
          <EmptyState
            className="mt-3 border-0 py-6"
            icon={<CheckCircle2 className="h-5 w-5 text-verified" />}
            title="Chưa ghi nhận điểm ngộ nhận nổi bật"
            description="Khi sinh viên phát sinh ngộ nhận tư duy, các khái niệm lặp lại nhiều nhất sẽ tự động tổng hợp tại đây."
          />
        ) : (
          <div className="mt-4 space-y-3">
            {heatmap.slice(0, 6).map((item) => {
              const widthPct = Math.max(15, Math.round((item.count / maxCount) * 100));
              const isHigh = item.severity === "high";
              return (
                <div
                  key={item.concept}
                  className="rounded-lg border border-slate-200 bg-canvas p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink-primary">
                      {item.concept}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge tone={isHigh ? "danger" : "warning"}>
                        {isHigh ? "Mức cao" : "Trung bình"}
                      </Badge>
                      <span className="font-mono text-xs font-semibold tabular-nums text-ink-primary">
                        {item.count} lượt
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full ${isHigh ? "bg-danger" : "bg-warning"}`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  {item.sample_note && (
                    <p className="mt-1.5 text-xs text-ink-secondary">{item.sample_note}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

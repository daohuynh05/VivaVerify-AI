import * as React from "react";
import { ChartNoAxesColumnIncreasing, CheckCircle2 } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DiagnosisLabel, HeatmapConcept } from "@/types";

export interface MisconceptionHeatmapProps {
  breakdown: Record<DiagnosisLabel, number>;
  heatmap: HeatmapConcept[];
  isRecruiting?: boolean;
}

const DIAG_ROWS: {
  key: DiagnosisLabel;
  label: string;
  bar: string;
  dot: string;
}[] = [
  {
    key: "genuine_mastery",
    label: "Làm chủ thật",
    bar: "bg-[#7f9c76]",
    dot: "bg-[#7f9c76]",
  },
  {
    key: "cognitive_misconception",
    label: "Ngộ nhận tư duy",
    bar: "bg-[#d49e71]",
    dot: "bg-[#d49e71]",
  },
  {
    key: "surface_ai_copy",
    label: "Cảnh báo chép AI",
    bar: "bg-[#b98082]",
    dot: "bg-[#b98082]",
  },
];

export function MisconceptionHeatmap({
  breakdown,
  heatmap,
  isRecruiting = false,
}: MisconceptionHeatmapProps) {
  const total =
    (breakdown.genuine_mastery || 0) +
    (breakdown.cognitive_misconception || 0) +
    (breakdown.surface_ai_copy || 0);
  const maxCount = Math.max(1, ...heatmap.map((h) => h.count));

  return (
    <Card variant="default" padding="sm" className="min-w-0 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint text-moss">
          <ChartNoAxesColumnIncreasing className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-bold leading-tight tracking-tight text-ink">
          Phân bố chẩn đoán
        </h2>
      </div>

      {total > 0 ? (
        <>
          <div
            aria-hidden="true"
            className="mb-3 flex h-2.5 gap-[3px] overflow-hidden rounded-full bg-canvas"
          >
            {DIAG_ROWS.map((row) => {
              const count = breakdown[row.key] || 0;
              if (count <= 0) return null;
              return (
                <span
                  key={row.key}
                  className={row.bar}
                  style={{ flexGrow: count }}
                />
              );
            })}
          </div>
          <ul className="space-y-2">
            {DIAG_ROWS.map((row) => (
              <li key={row.key} className="flex items-center gap-2.5 text-sm">
                <span
                  aria-hidden="true"
                  className={cn("h-2.5 w-2.5 rounded-full", row.dot)}
                />
                <span className="flex-1 text-ink-muted">{row.label}</span>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {breakdown[row.key] || 0}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm leading-relaxed text-ink-muted">
          Chưa có phân loại chẩn đoán cho các phiên đang xem.
        </p>
      )}

      <div className="mt-5 border-t border-line pt-4">
        <h2 className="text-lg font-bold tracking-tight text-ink">
          Bản đồ ngộ nhận tập thể
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Các khái niệm cần củng cố theo số{" "}
          {isRecruiting ? "ứng viên" : "sinh viên"}.
        </p>

        {heatmap.length === 0 ? (
          <EmptyState
            className="mt-3 py-6"
            icon={<CheckCircle2 className="h-5 w-5 text-moss" />}
            title="Chưa có ngộ nhận nổi bật"
            description="Các lỗ hổng khái niệm lặp lại nhiều nhất sẽ tự động tổng hợp tại đây."
          />
        ) : (
          <ul className="mt-3 space-y-2.5">
            {heatmap.slice(0, 5).map((item) => {
              const isHigh = item.severity === "high";
              const widthPct = Math.max(
                18,
                Math.round((item.count / maxCount) * 100)
              );
              return (
                <li
                  key={item.concept}
                  className={cn(
                    "rounded-2xl border border-line p-3.5",
                    isHigh ? "bg-[#f7ece8]" : "bg-[#f8efe2]"
                  )}
                >
                  <p className="break-words text-sm font-semibold leading-snug text-ink">
                    {item.concept}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs text-ink-muted">
                      {item.count} {isRecruiting ? "ứng viên" : "sinh viên"}
                    </span>
                    <Badge tone={isHigh ? "rose" : "peach"}>
                      {isHigh ? "Mức cao" : "Trung bình"}
                    </Badge>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full",
                        isHigh ? "bg-[#b98082]" : "bg-[#d49e71]"
                      )}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  {item.sample_note && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {item.sample_note}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}

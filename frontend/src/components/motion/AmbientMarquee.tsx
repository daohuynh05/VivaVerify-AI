import * as React from "react";
import { cn } from "@/lib/cn";

export interface AmbientMarqueeProps {
  items: { label: string; tag?: string; tone?: "mint" | "peach" | "sky" | "neutral" }[];
  className?: string;
}

const DOT_TONES = {
  mint: "bg-[#55754e]",
  peach: "bg-[#b06d35]",
  sky: "bg-[#3b727a]",
  neutral: "bg-[#7f8375]",
};

export function AmbientMarquee({ items, className }: AmbientMarqueeProps) {
  return (
    <div
      aria-label="Điểm nổi bật hệ thống"
      className={cn("vv-marquee-mask group relative overflow-hidden py-1.5", className)}
    >
      <div className="vv-marquee-track flex w-max items-center gap-2.5">
        {[0, 1].map((dup) => (
          <ul
            key={dup}
            aria-hidden={dup === 1 ? true : undefined}
            className="flex shrink-0 items-center gap-2.5"
          >
            {items.map((item, idx) => (
              <li
                key={`${dup}-${idx}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/90 px-3.5 py-2 text-xs font-semibold text-ink shadow-[0_1px_2px_rgba(48,44,24,0.04)] transition-colors hover:border-[#c3ccb8] hover:bg-paper"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full",
                    DOT_TONES[item.tone ?? "mint"]
                  )}
                />
                <span>{item.label}</span>
                {item.tag && (
                  <span className="rounded-full bg-[#f0eee5] px-2 py-0.5 font-mono text-[11px] font-medium text-moss">
                    {item.tag}
                  </span>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

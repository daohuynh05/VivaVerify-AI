"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type SpotlightTone = "moss" | "mint" | "apricot" | "rose" | "sky" | "dark";

const SPOTLIGHT_COLORS: Record<SpotlightTone, string> = {
  moss: "rgba(59, 82, 57, 0.085)",
  mint: "rgba(67, 108, 63, 0.11)",
  apricot: "rgba(180, 114, 52, 0.11)",
  rose: "rgba(163, 74, 74, 0.1)",
  sky: "rgba(49, 109, 118, 0.11)",
  dark: "rgba(163, 198, 154, 0.16)",
};

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: SpotlightTone;
  beam?: boolean;
  lift?: boolean;
}

export function SpotlightCard({
  tone = "moss",
  beam = false,
  lift = true,
  className,
  children,
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      style={
        {
          "--spotlight-color": SPOTLIGHT_COLORS[tone],
        } as React.CSSProperties
      }
      className={cn(
        "vv-spotlight group relative overflow-hidden transition-[transform,border-color,box-shadow] duration-200 ease-out",
        lift &&
          "hover:-translate-y-1 hover:border-[#c3ccb8] hover:shadow-[0_14px_30px_-20px_rgba(48,54,38,0.34)]",
        className
      )}
      {...rest}
    >
      {beam && <span aria-hidden="true" className="vv-border-beam" />}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

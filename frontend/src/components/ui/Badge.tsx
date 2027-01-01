import * as React from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "mint"
  | "peach"
  | "sky"
  | "rose"
  | "neutral"
  // Backwards-compatible semantic aliases
  | "brand"
  | "verified"
  | "warning"
  | "danger";

const toneClasses: Record<BadgeTone, string> = {
  mint: "bg-mint text-mint-ink border-transparent",
  peach: "bg-apricot text-apricot-ink border-transparent",
  sky: "bg-skywash text-skywash-ink border-transparent",
  rose: "bg-rosewash text-rosewash-ink border-transparent",
  neutral: "bg-[#efede5] text-[#514f43] border-transparent",
  brand: "bg-skywash text-skywash-ink border-transparent",
  verified: "bg-mint text-mint-ink border-transparent",
  warning: "bg-apricot text-apricot-ink border-transparent",
  danger: "bg-rosewash text-rosewash-ink border-transparent",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  tone = "mint",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-4",
        toneClasses[tone],
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

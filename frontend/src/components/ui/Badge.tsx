import * as React from "react";

export type BadgeTone = "neutral" | "brand" | "verified" | "warning" | "danger";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-slate-100/90 text-slate-700 border-slate-200/90",
  brand: "bg-blue-50/90 text-blue-800 border-blue-200/90",
  verified: "bg-emerald-50/90 text-emerald-800 border-emerald-200/90",
  warning: "bg-amber-50/90 text-amber-800 border-amber-200/90",
  danger: "bg-rose-50/90 text-rose-800 border-rose-200/90",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  tone = "neutral",
  className = "",
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-tight ${toneClasses[tone]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}

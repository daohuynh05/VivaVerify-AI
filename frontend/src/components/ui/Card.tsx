import * as React from "react";

export type CardVariant = "default" | "elevated" | "flat" | "tinted" | "navy";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  variant?: CardVariant;
}

const padClasses = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

const variantClasses: Record<CardVariant, string> = {
  default: "border border-slate-200/90 bg-surface shadow-card",
  elevated: "border border-slate-200/90 bg-surface shadow-elevated",
  flat: "border border-slate-200/90 bg-surface",
  tinted: "border border-slate-200/80 bg-canvas",
  navy: "border border-slate-800 bg-navy text-white shadow-elevated",
};

export function Card({
  padding = "md",
  variant = "default",
  className = "",
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-xl ${variantClasses[variant]} ${padClasses[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

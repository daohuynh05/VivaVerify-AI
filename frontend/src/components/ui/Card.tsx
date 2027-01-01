import * as React from "react";
import { cn } from "@/lib/cn";

export type CardVariant =
  | "default"
  | "elevated"
  | "flat"
  | "tinted"
  | "sage"
  | "navy";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  variant?: CardVariant;
}

const padClasses = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-7",
};

const variantClasses: Record<CardVariant, string> = {
  default: "rounded-[24px] border border-line bg-paper",
  elevated: "rounded-[24px] border border-line bg-paper shadow-card",
  flat: "rounded-[20px] border border-line bg-paper",
  tinted: "rounded-2xl border border-line bg-[#f7f6f0]",
  sage: "rounded-2xl border border-[#dbdfcf] bg-[#f1f3eb]",
  navy: "rounded-[24px] border border-[#2f353b] bg-ink text-white",
};

export function Card({
  padding = "md",
  variant = "default",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(variantClasses[variant], padClasses[padding], className)}
      {...rest}
    >
      {children}
    </div>
  );
}

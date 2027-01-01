import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextShimmerProps {
  children: React.ReactNode;
  className?: string;
}

export function TextShimmer({ children, className }: TextShimmerProps) {
  return (
    <span className={cn("vv-text-shimmer inline-block font-medium", className)}>
      {children}
    </span>
  );
}

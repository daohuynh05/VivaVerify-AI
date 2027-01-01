import * as React from "react";
import { AudioLines } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BrandMarkProps {
  tone?: "dark" | "sage";
  className?: string;
}

export function BrandMark({ tone = "dark", className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid h-10 w-10 shrink-0 place-items-center rounded-[13px]",
        tone === "dark"
          ? "bg-ink text-[#eef1e2]"
          : "bg-[#dfe7d7] text-moss",
        className
      )}
    >
      <AudioLines className="h-5 w-5" strokeWidth={1.75} />
    </span>
  );
}

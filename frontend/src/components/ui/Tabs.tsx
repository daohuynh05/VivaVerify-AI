"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TabOption<T extends string> {
  id: T;
  label: string;
  badge?: string | number;
}

export interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors cursor-pointer",
              active
                ? "bg-ink text-white"
                : "border border-line bg-paper text-ink-muted hover:bg-[#f0eee5] hover:text-ink"
            )}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 font-mono text-xs tabular-nums",
                  active
                    ? "bg-white/15 text-white"
                    : "bg-canvas text-ink-muted"
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

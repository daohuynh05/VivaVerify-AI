"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { WARM_SPRING } from "@/components/motion";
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
  const groupId = React.useId();

  return (
    <div
      role="tablist"
      className={cn(
        "no-scrollbar flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0",
        className
      )}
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
              "relative inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer sm:min-h-[42px] sm:px-4",
              active
                ? "text-white"
                : "border border-line bg-paper text-ink-muted hover:bg-[#f0eee5] hover:text-ink"
            )}
          >
            {active && (
              <m.span
                layoutId={`vv-tabs-${groupId}`}
                transition={WARM_SPRING}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-ink"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  "relative z-10 rounded-full px-2 py-0.5 font-mono text-xs tabular-nums",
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

"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/cn";

export const RadixTabs = TabsPrimitive.Root;
export const RadixTabsContent = TabsPrimitive.Content;

export const RadixTabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
    variant?: "segmented" | "pills" | "subtle";
  }
>(function RadixTabsList({ className, variant = "segmented", ...props }, ref) {
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        variant === "segmented"
          ? "grid rounded-full bg-[#efede6] p-1"
          : variant === "pills"
          ? "flex flex-wrap gap-1.5"
          : "flex flex-wrap gap-1",
        className
      )}
      {...props}
    />
  );
});

export const RadixTabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & {
    variant?: "segmented" | "pills" | "subtle";
  }
>(function RadixTabsTrigger({ className, variant = "segmented", ...props }, ref) {
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        "inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-all cursor-pointer",
        variant === "segmented"
          ? "text-ink-muted data-[state=active]:bg-paper data-[state=active]:text-ink data-[state=active]:shadow-[0_1px_3px_rgba(48,44,24,0.09)]"
          : variant === "pills"
          ? "text-ink-muted hover:bg-[#f2f1ea] data-[state=active]:bg-ink data-[state=active]:text-white"
          : "text-ink-muted hover:bg-[#f1efe6] data-[state=active]:bg-[#eeeee4] data-[state=active]:text-moss",
        className
      )}
      {...props}
    />
  );
});

"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as m from "motion/react-m";
import { WARM_SPRING } from "@/components/motion";
import { cn } from "@/lib/cn";

interface TabsMotionCtx {
  activeValue?: string;
  layoutGroupId: string;
}

const RadixTabsContext = React.createContext<TabsMotionCtx | null>(null);

export const RadixTabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(function RadixTabs({ value, defaultValue, onValueChange, ...props }, ref) {
  const layoutGroupId = React.useId();
  const [internalValue, setInternalValue] = React.useState<string | undefined>(
    defaultValue
  );
  const activeValue = value !== undefined ? value : internalValue;

  const handleValueChange = React.useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternalValue(next);
      }
      onValueChange?.(next);
    },
    [value, onValueChange]
  );

  return (
    <RadixTabsContext.Provider value={{ activeValue, layoutGroupId }}>
      <TabsPrimitive.Root
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        {...props}
      />
    </RadixTabsContext.Provider>
  );
});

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
          ? "no-scrollbar flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap"
          : "no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto sm:flex-wrap",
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
>(function RadixTabsTrigger(
  { className, variant = "segmented", children, value, ...props },
  ref
) {
  const ctx = React.useContext(RadixTabsContext);
  const isActive = ctx?.activeValue === value;

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      className={cn(
        "relative inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer",
        variant === "segmented"
          ? "text-ink-muted data-[state=active]:text-ink"
          : variant === "pills"
          ? "text-ink-muted hover:bg-[#f2f1ea] data-[state=active]:text-white"
          : "text-ink-muted hover:bg-[#f1efe6] data-[state=active]:text-moss",
        className
      )}
      {...props}
    >
      {isActive && ctx && (
        <m.span
          layoutId={`vv-tab-${ctx.layoutGroupId}`}
          transition={WARM_SPRING}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full",
            variant === "segmented"
              ? "bg-paper shadow-[0_1px_3px_rgba(48,44,24,0.09)]"
              : variant === "pills"
              ? "bg-ink"
              : "bg-[#eeeee4]"
          )}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </TabsPrimitive.Trigger>
  );
});

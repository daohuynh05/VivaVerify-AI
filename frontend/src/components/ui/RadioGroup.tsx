"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/cn";

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(function RadioGroup({ className, ...props }, ref) {
  return (
    <RadioGroupPrimitive.Root
      ref={ref}
      className={cn("grid gap-2.5", className)}
      {...props}
    />
  );
});

export const RadioCardItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(function RadioCardItem({ className, children, ...props }, ref) {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        "group flex min-h-[68px] items-center gap-3 rounded-xl border border-line bg-[#f9f8f3] p-3 text-left transition-colors hover:border-[#a1af97] data-[state=checked]:border-[#9da990] data-[state=checked]:bg-[#eff3e9] disabled:cursor-not-allowed disabled:opacity-45",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">{children}</div>
      <span
        aria-hidden="true"
        className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border border-[#8a9581] group-data-[state=checked]:border-moss"
      >
        <RadioGroupPrimitive.Indicator className="block h-2 w-2 rounded-full bg-moss" />
      </span>
    </RadioGroupPrimitive.Item>
  );
});

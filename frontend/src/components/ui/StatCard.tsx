import * as React from "react";
import { AnimatedNumber } from "@/components/motion";
import { cn } from "@/lib/cn";

export interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  detail?: string;
  icon: React.ReactNode;
  iconTintClass?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  unit,
  detail,
  icon,
  iconTintClass = "bg-mint text-moss",
  className,
}: StatCardProps) {
  return (
    <article
      className={cn(
        "group min-w-0 rounded-[17px] border border-line bg-paper px-4 py-3.5 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#cfd5c6] hover:shadow-[0_10px_24px_-18px_rgba(48,44,24,0.28)] sm:px-5 sm:py-4",
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-[11px] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110",
            iconTintClass
          )}
        >
          {icon}
        </span>
        <h2 className="text-xs font-medium leading-snug text-ink-muted sm:text-sm">
          {title}
        </h2>
      </div>
      <p className="mt-2 font-mono text-[27px] font-medium leading-tight tracking-[-0.06em] tabular-nums text-ink sm:text-[31px]">
        <AnimatedNumber value={value} />
        {unit && (
          <span className="ml-1.5 font-sans text-sm font-medium tracking-normal text-ink-muted">
            {unit}
          </span>
        )}
      </p>
      {detail && <p className="mt-1.5 text-xs text-ink-muted">{detail}</p>}
    </article>
  );
}

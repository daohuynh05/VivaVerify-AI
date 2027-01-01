"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  holdMs?: number;
  loading?: boolean;
  disabled?: boolean;
  label: string;
  holdingLabel?: string;
  className?: string;
}

export function HoldToConfirmButton({
  onConfirm,
  holdMs = 1200,
  loading = false,
  disabled = false,
  label,
  holdingLabel = "Giữ tiếp để xác nhận...",
  className,
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const rafRef = React.useRef<number | null>(null);
  const startRef = React.useRef<number>(0);
  const triggeredRef = React.useRef(false);

  const cancelHold = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    setProgress(0);
  }, []);

  React.useEffect(() => cancelHold, [cancelHold]);

  const startHold = () => {
    if (disabled || loading) return;
    triggeredRef.current = false;
    setHolding(true);
    startRef.current = performance.now();

    const step = (now: number) => {
      const pct = Math.min((now - startRef.current) / holdMs, 1);
      setProgress(pct);
      if (pct >= 1) {
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          cancelHold();
          void onConfirm();
        }
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cancelHold();
        }
      }}
      className={cn(
        "relative inline-flex min-h-[44px] select-none items-center justify-center gap-2 overflow-hidden rounded-full border border-[#823333]/30 bg-[#993f3f] px-5 py-2 text-sm font-semibold text-white transition-transform duration-150 cursor-pointer active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
        holding && "scale-[0.98]",
        className
      )}
    >
      <span
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
        className="pointer-events-none absolute inset-0 origin-left bg-[#692222]/85 transition-none"
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {loading ? "Đang xử lý..." : holding ? holdingLabel : label}
      </span>
    </button>
  );
}

"use client";

import * as React from "react";

export interface AnimatedNumberProps {
  value: string | number;
  durationMs?: number;
}

const LEADING_NUMBER_RE = /^(-?\d+(?:[.,]\d+)?)(.*)$/;

export function AnimatedNumber({
  value,
  durationMs = 380,
}: AnimatedNumberProps) {
  const raw = String(value);
  const [display, setDisplay] = React.useState(raw);
  const prevTargetRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const match = raw.match(LEADING_NUMBER_RE);
    if (!match) {
      setDisplay(raw);
      return;
    }

    const numStr = match[1];
    const suffix = match[2] ?? "";

    // Skip complex thousand-separated currency strings like "1.200.000đ"
    const dotCount = (numStr.match(/\./g) || []).length;
    if (dotCount > 1 || (numStr.includes(".") && numStr.includes(","))) {
      setDisplay(raw);
      return;
    }

    const decimalSep = numStr.includes(",") ? "," : numStr.includes(".") ? "." : "";
    const decimals = decimalSep ? numStr.split(decimalSep)[1]?.length ?? 0 : 0;
    const target = Number(numStr.replace(",", "."));
    if (!Number.isFinite(target)) {
      setDisplay(raw);
      return;
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || prevTargetRef.current === target) {
      prevTargetRef.current = target;
      setDisplay(raw);
      return;
    }

    const startVal = prevTargetRef.current ?? 0;
    prevTargetRef.current = target;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;

      if (progress >= 1) {
        setDisplay(raw);
        return;
      }

      const formatted =
        decimals > 0
          ? current.toFixed(decimals).replace(".", decimalSep)
          : String(Math.round(current));
      setDisplay(`${formatted}${suffix}`);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [raw, durationMs]);

  return <>{display}</>;
}

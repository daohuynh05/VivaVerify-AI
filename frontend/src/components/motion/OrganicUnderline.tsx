"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { WARM_EASE } from "./MotionProvider";

export function OrganicUnderline({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block text-moss">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 16"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full overflow-visible"
      >
        <m.path
          d="M4 11.5 C 58 3.5, 162 2.5, 236 10"
          fill="none"
          stroke="#6a8562"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 0.85 }}
          transition={{ duration: 0.75, delay: 0.15, ease: WARM_EASE }}
        />
      </svg>
    </span>
  );
}

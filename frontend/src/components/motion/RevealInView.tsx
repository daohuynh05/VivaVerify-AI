"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { WARM_EASE } from "./MotionProvider";

export interface RevealInViewProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function RevealInView({
  children,
  className,
  delay = 0,
  y = 14,
}: RevealInViewProps) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.38, delay, ease: WARM_EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
}

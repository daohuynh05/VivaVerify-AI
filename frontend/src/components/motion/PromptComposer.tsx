"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface PromptComposerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  maxHeight?: number;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  statusBanner?: React.ReactNode;
  className?: string;
}

export function PromptComposer({
  id,
  value,
  onChange,
  disabled = false,
  placeholder,
  maxHeight = 260,
  footerLeft,
  footerRight,
  statusBanner,
  className,
}: PromptComposerProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [value, maxHeight]);

  return (
    <div
      className={cn(
        "rounded-[18px] border border-[#dbded2] bg-[#fdfcf7] transition-colors focus-within:border-moss focus-within:ring-2 focus-within:ring-moss/10",
        disabled && "opacity-75",
        className
      )}
    >
      <textarea
        ref={textareaRef}
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        className="block min-h-[124px] w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none disabled:cursor-not-allowed"
      />

      {statusBanner && (
        <div className="border-t border-line/70 bg-[#f6f5ee] px-4 py-2 text-xs">
          {statusBanner}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line/80 px-3 py-2.5 sm:px-3.5">
        <div className="flex flex-wrap items-center gap-2">{footerLeft}</div>
        <div className="flex flex-wrap items-center gap-2">{footerRight}</div>
      </div>
    </div>
  );
}

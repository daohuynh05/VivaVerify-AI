import * as React from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "verified";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-hover border border-brand-hover/20 shadow-[0_1px_2px_rgba(11,25,44,0.14),inset_0_1px_0_rgba(255,255,255,0.14)]",
  secondary:
    "bg-surface text-ink-primary hover:bg-subtle hover:border-slate-400/70 border border-slate-300 shadow-[0_1px_2px_rgba(11,25,44,0.04)]",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink-primary border border-transparent",
  danger:
    "bg-danger text-white hover:bg-rose-800 border border-rose-900/20 shadow-[0_1px_2px_rgba(11,25,44,0.14)]",
  verified:
    "bg-verified text-white hover:bg-emerald-800 border border-emerald-900/20 shadow-[0_1px_2px_rgba(11,25,44,0.14),inset_0_1px_0_rgba(255,255,255,0.12)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-3 py-1.5 text-sm",
  md: "min-h-[44px] px-4 py-2 text-sm",
  lg: "min-h-[48px] px-5 py-2.5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 ease-out active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

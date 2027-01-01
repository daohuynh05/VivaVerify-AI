import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "mint"
  | "danger"
  | "verified";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  asChild?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-white hover:bg-[#383d37] border border-transparent shadow-card hover:shadow-[0_8px_20px_-12px_rgba(30,35,41,0.55)]",
  secondary:
    "bg-paper text-ink hover:bg-[#f0eee5] hover:border-[#cfd5c6] border border-line hover:shadow-[0_6px_16px_-12px_rgba(48,44,24,0.28)]",
  ghost:
    "bg-transparent text-ink hover:bg-canvas border border-transparent",
  mint:
    "bg-[#e9efe3] text-moss hover:bg-[#e0ead9] border border-[#cbd6c4] hover:shadow-[0_6px_16px_-12px_rgba(59,82,57,0.3)]",
  danger:
    "bg-[#993f3f] text-white hover:bg-[#823333] border border-transparent hover:shadow-[0_8px_18px_-12px_rgba(153,63,63,0.5)]",
  verified:
    "bg-moss text-white hover:bg-moss-hover border border-transparent shadow-card hover:shadow-[0_8px_20px_-12px_rgba(59,82,57,0.5)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[38px] px-4 py-1.5 text-sm",
  md: "min-h-[44px] px-5 py-2 text-sm",
  lg: "min-h-[48px] px-6 py-2.5 text-sm",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      asChild = false,
      className,
      children,
      type = "button",
      ...rest
    },
    ref
  ) {
    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[transform,background-color,border-color,box-shadow,color] duration-150 ease-out hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.97] [&_svg]:shrink-0",
            variantClasses[variant],
            sizeClasses[size],
            className
          )}
          {...rest}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[transform,background-color,border-color,box-shadow,color] duration-150 ease-out hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:active:scale-100 [&_svg]:shrink-0",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...rest}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

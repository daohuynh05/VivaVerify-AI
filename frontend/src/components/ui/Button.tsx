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
    "bg-ink text-white hover:bg-[#383d37] border border-transparent shadow-card",
  secondary:
    "bg-paper text-ink hover:bg-[#f0eee5] border border-line",
  ghost:
    "bg-transparent text-ink hover:bg-canvas border border-transparent",
  mint:
    "bg-[#e9efe3] text-moss hover:bg-[#e0ead9] border border-[#cbd6c4]",
  danger:
    "bg-[#993f3f] text-white hover:bg-[#823333] border border-transparent",
  verified:
    "bg-moss text-white hover:bg-moss-hover border border-transparent shadow-card",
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
            "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 [&_svg]:shrink-0",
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
          "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:shrink-0",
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

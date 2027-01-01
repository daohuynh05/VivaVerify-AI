import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type AlertTone = "info" | "success" | "warning" | "error";

const styles: Record<
  AlertTone,
  { wrap: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  info: {
    wrap: "border-[#cddcdd] bg-skywash text-skywash-ink",
    Icon: Info,
  },
  success: {
    wrap: "border-[#c7d6bf] bg-mint text-mint-ink",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-[#ebd2b7] bg-apricot text-apricot-ink",
    Icon: AlertTriangle,
  },
  error: {
    wrap: "border-[#e9c8c5] bg-rosewash text-rosewash-ink",
    Icon: AlertCircle,
  },
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function Alert({
  tone = "info",
  title,
  children,
  action,
  className,
}: AlertProps) {
  const { wrap, Icon } = styles[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
        wrap,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5" : ""}>{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

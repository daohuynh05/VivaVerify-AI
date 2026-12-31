import * as React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

type AlertTone = "info" | "success" | "warning" | "error";

const styles: Record<AlertTone, { wrap: string; Icon: React.ComponentType<{ className?: string }> }> = {
  info: {
    wrap: "border-blue-200 bg-blue-50 text-blue-900",
    Icon: Info,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50 text-emerald-900",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50 text-amber-900",
    Icon: AlertTriangle,
  },
  error: {
    wrap: "border-rose-200 bg-rose-50 text-rose-900",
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
  className = "",
}: AlertProps) {
  const { wrap, Icon } = styles[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${wrap} ${className}`}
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

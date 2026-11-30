import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tone = "navy",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: LucideIcon;
  tone?: "navy" | "danger" | "warning" | "success";
}) {
  const accent = {
    navy: "bg-govblue",
    danger: "bg-danger",
    warning: "bg-warning",
    success: "bg-success",
  }[tone];
  const iconTone = {
    navy: "text-govblue bg-info-soft",
    danger: "text-danger bg-danger-soft",
    warning: "text-warning bg-warning-soft",
    success: "text-success bg-success-soft",
  }[tone];

  return (
    <div className="gov-card relative overflow-hidden p-4">
      <span className={cn("absolute top-0 bottom-0 left-0 w-1", accent)} aria-hidden />
      <div className="flex items-start justify-between gap-3 pl-2">
        <div className="min-w-0">
          <p className="text-muted-foreground text-[12px] font-bold tracking-wider uppercase">
            {label}
          </p>
          <p className="text-navy mt-1.5 text-3xl leading-none font-bold tabular-nums">{value}</p>
          {sub && <p className="text-muted-foreground mt-1.5 text-xs">{sub}</p>}
        </div>
        {Icon && (
          <span className={cn("rounded-sm p-2", iconTone)} aria-hidden="true">
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </div>
  );
}

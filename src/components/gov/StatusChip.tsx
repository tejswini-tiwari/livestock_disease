import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "danger" | "warning" | "success" | "info" | "neutral";

const toneClasses: Record<Tone, string> = {
  danger: "bg-danger-soft text-danger border-danger/30",
  warning: "bg-warning-soft text-warning border-warning/30",
  success: "bg-success-soft text-success border-success/30",
  info: "bg-info-soft text-govblue border-govblue/30",
  neutral: "bg-muted text-muted-foreground border-border",
};

const toneIcon: Record<Tone, typeof CircleDot> = {
  danger: ShieldAlert,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Clock,
  neutral: CircleDot,
};

/** Status is always conveyed with an icon AND text, never colour alone. */
export function StatusChip({
  label,
  tone = "neutral",
  className,
  icon: IconOverride,
}: {
  label: string;
  tone?: Tone;
  className?: string;
  icon?: typeof CircleDot;
}) {
  const Icon = IconOverride ?? toneIcon[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function riskTone(risk: string): Tone {
  const r = risk.toLowerCase();
  if (r.startsWith("high")) return "danger";
  if (r.startsWith("medium")) return "warning";
  if (r.startsWith("low")) return "success";
  return "neutral";
}

export function statusTone(status: string): Tone {
  switch (status) {
    case "Positive":
    case "ACTIVE WITHDRAWAL":
    case "Priority":
    case "High Priority":
      return "danger";
    case "Testing":
    case "Pending":
    case "Awaiting Lab":
    case "Under Review":
    case "Under Investigation":
    case "REVIEW REQUIRED":
    case "Needs Attention":
      return "warning";
    case "Completed":
    case "Negative":
    case "Verified":
    case "Resolved":
    case "CLEARED":
    case "Good":
    case "Ready":
      return "success";
    default:
      return "neutral";
  }
}

export { XCircle };

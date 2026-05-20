import { AlertTriangle, ChevronDown, Minus } from "lucide-react";
import { priorityHigh, priorityLow, priorityMedium, priorityUnknown } from "../../theme/classes";

type Priority = "LOW" | "MEDIUM" | "HIGH";

const map: Record<Priority, { label: string; Icon: typeof Minus; cls: string }> = {
  LOW: { label: "Low", Icon: ChevronDown, cls: priorityLow },
  MEDIUM: { label: "Medium", Icon: Minus, cls: priorityMedium },
  HIGH: { label: "High", Icon: AlertTriangle, cls: priorityHigh },
};

export function PriorityIcon({ priority }: { priority: string }) {
  const p = map[priority as Priority] ?? {
    label: priority,
    Icon: Minus,
    cls: priorityUnknown,
  };
  const Icon = p.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${p.cls}`} title={p.label}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden strokeWidth={2.5} />
      {p.label}
    </span>
  );
}

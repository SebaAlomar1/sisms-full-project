import { statusBadgeFallback, statusBadgeStyles } from "../../theme/classes";

type IncidentStatus = "NEW" | "IN_PROGRESS" | "NEEDS_INFO" | "RESOLVED" | "CLOSED";

export function StatusBadge({ status }: { status: string }) {
  const cls = statusBadgeStyles[status as IncidentStatus] ?? statusBadgeFallback;
  return <span className={cls}>{status.replaceAll("_", " ")}</span>;
}

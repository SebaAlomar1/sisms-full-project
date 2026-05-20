import type { IncidentStatus } from "@prisma/client";

export const allowedTransitions: Record<IncidentStatus, IncidentStatus[]> = {
  NEW: ["IN_PROGRESS", "NEEDS_INFO"],
  IN_PROGRESS: ["NEEDS_INFO", "RESOLVED", "NEW"],
  NEEDS_INFO: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "IN_PROGRESS"],
  CLOSED: [],
};

export function canTransition(from: IncidentStatus, to: IncidentStatus): boolean {
  return allowedTransitions[from]?.includes(to) ?? false;
}

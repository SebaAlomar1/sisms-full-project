/** Mirrors backend incident-status-machine allowedTransitions. */
export const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  NEW: ["IN_PROGRESS", "NEEDS_INFO"],
  IN_PROGRESS: ["NEEDS_INFO", "RESOLVED", "NEW"],
  NEEDS_INFO: ["IN_PROGRESS", "RESOLVED"],
  RESOLVED: ["CLOSED", "IN_PROGRESS"],
  CLOSED: [],
};

export function allowedNextStatuses(current: string): string[] {
  return ALLOWED_TRANSITIONS[current] ?? [];
}

/** Next statuses the technician may select (empty = read-only). */
export function statusOptionsForTechnician(current: string): string[] {
  return allowedNextStatuses(current);
}

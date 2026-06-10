import type { IncidentStatus, Prisma } from "@prisma/client";

/** Active queue statuses (everything except terminal closed/cancel states). */
export const VISIBLE_UNTIL_CLOSED: IncidentStatus[] = [
  "NEW",
  "IN_PROGRESS",
  "NEEDS_INFO",
  "RESOLVED",
  "PENDING_ROUTING",
  "WAITING_PARTS",
  "WAITING_OTHER_ENTITY",
  "TRANSFERRED_TO_OTHER_DEPT",
  "PARTIALLY_PROCESSED",
  "UNPROCESSABLE",
  "IN_EXECUTION",
  "COMPLETED",
  "DELAYED",
];

export function activeIncidentStatusFilter(): Prisma.EnumIncidentStatusFilter {
  return { in: [...VISIBLE_UNTIL_CLOSED] };
}

/** Approver (ADMIN role in DB → "موظف") sees every non-closed report. */
export function adminIncidentWhere(): Prisma.IncidentWhereInput {
  return { status: activeIncidentStatusFilter() };
}

/** Agency (TECHNICIAN role in DB → "جهة معنية") sees only reports forwarded to them. */
export function technicianIncidentWhere(userId: string): Prisma.IncidentWhereInput {
  return {
    status: activeIncidentStatusFilter(),
    technicianId: userId,
  };
}

export function technicianCanAccessIncident(
  incident: { technicianId: string | null },
  userId: string
): boolean {
  return incident.technicianId === userId;
}

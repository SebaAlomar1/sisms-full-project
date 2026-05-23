import type { IncidentStatus, Prisma } from "@prisma/client";



/** Statuses that remain visible in manager/technician active queues (hidden only when closed). */

export const VISIBLE_UNTIL_CLOSED: IncidentStatus[] = [

  "NEW",

  "IN_PROGRESS",

  "NEEDS_INFO",

  "RESOLVED",

];



export function activeIncidentStatusFilter(): Prisma.EnumIncidentStatusFilter {

  return { in: [...VISIBLE_UNTIL_CLOSED] };

}



/** Manager (admin) sees every non-closed incident regardless of assignment. */

export function adminIncidentWhere(): Prisma.IncidentWhereInput {

  return { status: activeIncidentStatusFilter() };

}



/** Technician queue: only incidents routed to this technician. */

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



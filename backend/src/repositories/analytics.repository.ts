import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class AnalyticsRepository {
  async countIncidents(where?: Prisma.IncidentWhereInput): Promise<number> {
    return prisma.incident.count({ where: where ?? {} });
  }

  async countIncidentsGlobal(): Promise<number> {
    return prisma.incident.count();
  }

  async countSlaBreaches(incidentWhere?: Prisma.IncidentWhereInput): Promise<number> {
    const base = { isEscalated: true } as const;
    if (!incidentWhere) {
      return prisma.slaManagement.count({ where: base });
    }
    return prisma.slaManagement.count({
      where: { ...base, incident: incidentWhere },
    });
  }

  async averageResolutionHours(where?: Prisma.IncidentWhereInput): Promise<number | null> {
    const rows = await prisma.incident.findMany({
      where: { ...(where ?? {}), resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true },
    });
    if (rows.length === 0) return null;
    const totalMs = rows.reduce((sum, r) => {
      if (!r.resolvedAt) return sum;
      return sum + (r.resolvedAt.getTime() - r.createdAt.getTime());
    }, 0);
    return totalMs / rows.length / (1000 * 60 * 60);
  }

  async technicianPerformance() {
    const techs = await prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      select: { id: true, fullName: true },
    });
    const results = [];
    for (const t of techs) {
      const assigned = await prisma.incident.count({ where: { technicianId: t.id } });
      const resolved = await prisma.incident.count({
        where: { technicianId: t.id, status: { in: ["RESOLVED", "CLOSED"] } },
      });
      results.push({ technicianId: t.id, fullName: t.fullName, assigned, resolved });
    }
    return results;
  }

  async incidentsByStatus(where: Prisma.IncidentWhereInput) {
    const rows = await prisma.incident.groupBy({
      by: ["status"],
      where,
      _count: { _all: true },
    });
    return rows.map((r) => ({ status: r.status, count: r._count._all }));
  }

  /** Last `days` calendar days (UTC date keys), inclusive of today. */
  async incidentsCreatedPerDay(where: Prisma.IncidentWhereInput, days: number) {
    const end = new Date();
    end.setUTCHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    start.setUTCHours(0, 0, 0, 0);

    const rows = await prisma.incident.findMany({
      where: { ...where, createdAt: { gte: start, lte: end } },
      select: { createdAt: true },
    });

    const keys: string[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      keys.push(d.toISOString().slice(0, 10));
    }
    const counts = new Map<string, number>(keys.map((k) => [k, 0]));
    for (const r of rows) {
      const k = r.createdAt.toISOString().slice(0, 10);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return keys.map((day) => ({ day, count: counts.get(day) ?? 0 }));
  }
}

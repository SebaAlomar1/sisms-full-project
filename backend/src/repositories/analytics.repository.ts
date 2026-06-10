import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { ORG_DEPARTMENTS_SEED } from "../domain/org-departments.js";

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
    const allowedDepartmentNames = ORG_DEPARTMENTS_SEED.map((d) => d.nameAr);
    const approvedDepartments = await prisma.serviceDepartment.findMany({
      where: { nameAr: { in: allowedDepartmentNames }, isActive: true },
      select: { defaultTechnicianId: true },
    });
    const approvedTechIds = approvedDepartments
      .map((d) => d.defaultTechnicianId)
      .filter((id): id is string => Boolean(id));
    if (approvedTechIds.length === 0) return [];

    const techs = await prisma.user.findMany({
      where: { role: "TECHNICIAN", id: { in: approvedTechIds } },
      select: { id: true, fullName: true },
    });
    const results = [];
    for (const t of techs) {
      const assigned = await prisma.incident.count({ where: { technicianId: t.id } });
      const resolved = await prisma.incident.count({
        where: { technicianId: t.id, status: { in: ["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION"] } },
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

  /**
   * Counts incidents grouped by their concerned-agency department. Rows are
   * enriched with the department's `code`, `nameAr`, `nameEn`, and `sortOrder`
   * so the frontend can render a localized horizontal bar chart without a
   * second round trip. Incidents that have not been routed yet
   * (`serviceDepartmentId IS NULL`) are returned as a synthetic row with
   * `departmentId === null` so admins can see the unassigned backlog at a
   * glance — that is the bucket they most often need to act on.
   */
  async incidentsByServiceDepartment(where?: Prisma.IncidentWhereInput) {
    const baseWhere = where ?? {};
    const grouped = await prisma.incident.groupBy({
      by: ["serviceDepartmentId"],
      where: baseWhere,
      _count: { _all: true },
    });

    const knownIds = grouped
      .map((g) => g.serviceDepartmentId)
      .filter((id): id is number => id !== null);

    const departments =
      knownIds.length === 0
        ? []
        : await prisma.serviceDepartment.findMany({
            where: { id: { in: knownIds } },
            select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true },
          });

    const deptById = new Map(departments.map((d) => [d.id, d]));

    const rows = grouped.map((g) => {
      if (g.serviceDepartmentId === null) {
        return {
          departmentId: null as number | null,
          code: "UNASSIGNED" as string,
          nameAr: "غير معيّن",
          nameEn: "Unassigned",
          sortOrder: 9999,
          count: g._count._all,
        };
      }
      const meta = deptById.get(g.serviceDepartmentId);
      return {
        departmentId: g.serviceDepartmentId,
        code: meta?.code ?? `DEPT_${g.serviceDepartmentId}`,
        nameAr: meta?.nameAr ?? `قسم ${g.serviceDepartmentId}`,
        nameEn: meta?.nameEn ?? `Department ${g.serviceDepartmentId}`,
        sortOrder: meta?.sortOrder ?? 0,
        count: g._count._all,
      };
    });

    return rows.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.sortOrder - b.sortOrder;
    });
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

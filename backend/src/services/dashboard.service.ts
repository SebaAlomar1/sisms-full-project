import type { Prisma, Role } from "@prisma/client";
import {
  activeIncidentStatusFilter,
  adminIncidentWhere,
  technicianIncidentWhere,
} from "../domain/incident-access.js";
import { AppError } from "../errors/AppError.js";
import { AnalyticsRepository } from "../repositories/analytics.repository.js";

export type StatusCount = { status: string; count: number };
export type DayCount = { day: string; count: number };

export class DashboardService {
  constructor(private readonly analytics: AnalyticsRepository) {}

  async getDashboard() {
    const where: Prisma.IncidentWhereInput = adminIncidentWhere();
    const [
      totalIncidents,
      slaBreaches,
      avgResolutionHours,
      technicianPerformance,
      byStatus,
      trend14,
      byDepartment,
    ] = await Promise.all([
      this.analytics.countIncidents(where),
      this.analytics.countSlaBreaches(),
      this.analytics.averageResolutionHours(where),
      this.analytics.technicianPerformance(),
      this.analytics.incidentsByStatus(where),
      this.analytics.incidentsCreatedPerDay(where, 14),
      this.analytics.incidentsByServiceDepartment(where),
    ]);
    return {
      totalIncidents,
      slaBreaches,
      averageResolutionHours: avgResolutionHours,
      technicianPerformance,
      byStatus,
      trend14,
      byDepartment,
    };
  }

  /** KPIs + charts scoped to the signed-in employee or technician. */
  async getRoleSummary(userId: string, role: Role) {
    if (role === "ADMIN") {
      throw new AppError(403, "Admin dashboard is at /api/system/dashboard");
    }
    const where = this.incidentWhereForUser(userId, role);
    const [totalIncidents, slaBreaches, avgResolutionHours, byStatus, trend14] = await Promise.all([
      this.analytics.countIncidents(where),
      this.analytics.countSlaBreaches(where),
      this.analytics.averageResolutionHours(where),
      this.analytics.incidentsByStatus(where),
      this.analytics.incidentsCreatedPerDay(where, 14),
    ]);
    return {
      scope: role === "EMPLOYEE" ? ("employee" as const) : ("technician" as const),
      totalIncidents,
      slaBreaches,
      averageResolutionHours: avgResolutionHours,
      byStatus,
      trend14,
    };
  }

  private incidentWhereForUser(userId: string, role: Role): Prisma.IncidentWhereInput {
    if (role === "EMPLOYEE") {
      return { creatorId: userId, status: activeIncidentStatusFilter() };
    }
    if (role === "TECHNICIAN") return technicianIncidentWhere(userId);
    throw new AppError(400, "Unsupported role for summary");
  }
}

import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class AuditLogRepository {
  async create(data: Prisma.AuditLogCreateInput) {
    return prisma.auditLog.create({ data });
  }

  async listByIncident(incidentId: number) {
    return prisma.auditLog.findMany({
      where: { incidentId },
      orderBy: { createdAt: "asc" },
      include: { actor: { select: { id: true, fullName: true, role: true } } },
    });
  }

  async listForAdmin(options: { limit: number; offset: number; incidentId?: number }) {
    return prisma.auditLog.findMany({
      where: options.incidentId ? { incidentId: options.incidentId } : undefined,
      orderBy: { createdAt: "desc" },
      take: options.limit,
      skip: options.offset,
      include: {
        actor: { select: { id: true, fullName: true, email: true, role: true } },
        incident: {
          select: {
            id: true,
            title: true,
            status: true,
            serviceDepartment: { select: { id: true, nameAr: true, nameEn: true, code: true } },
          },
        },
      },
    });
  }
}

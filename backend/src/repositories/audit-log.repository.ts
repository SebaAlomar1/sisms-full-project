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
}

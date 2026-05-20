import type { IncidentPriority, IncidentStatus, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export interface IncidentListFilters {
  status?: IncidentStatus;
  priority?: IncidentPriority;
  categoryId?: number;
}

export class IncidentRepository {
  async create(data: Prisma.IncidentCreateInput) {
    return prisma.incident.create({ data });
  }

  async findById(id: number) {
    return prisma.incident.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, fullName: true, email: true, role: true } },
        technician: { select: { id: true, fullName: true, email: true, role: true } },
        category: true,
        sla: true,
        aiAnalysis: {
          include: {
            predictedCategory: true,
            suggestedKb: { select: { id: true, title: true, isPublished: true } },
            duplicateOfOriginal: { select: { id: true, title: true } },
          },
        },
      },
    });
  }

  async listForEmployee(userId: string, filters: IncidentListFilters) {
    return prisma.incident.findMany({
      where: {
        creatorId: userId,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.categoryId && { categoryId: filters.categoryId }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        technician: { select: { id: true, fullName: true } },
      },
    });
  }

  async listForTechnician(userId: string, filters: IncidentListFilters) {
    return prisma.incident.findMany({
      where: {
        technicianId: userId,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.categoryId && { categoryId: filters.categoryId }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        creator: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async listForAdmin(filters: IncidentListFilters) {
    return prisma.incident.findMany({
      where: {
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.categoryId && { categoryId: filters.categoryId }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        creator: { select: { id: true, fullName: true } },
        technician: { select: { id: true, fullName: true } },
      },
    });
  }

  async update(id: number, data: Prisma.IncidentUpdateInput) {
    return prisma.incident.update({ where: { id }, data });
  }

  async findSimilarOpenByTitle(title: string, excludeId?: number) {
    const normalized = title.trim().toLowerCase();
    return prisma.incident.findFirst({
      where: {
        id: excludeId ? { not: excludeId } : undefined,
        status: { notIn: ["CLOSED", "RESOLVED"] },
        title: { equals: title, mode: "insensitive" },
      },
    });
  }
}

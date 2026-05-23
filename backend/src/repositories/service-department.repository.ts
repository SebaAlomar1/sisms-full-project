import { prisma } from "../lib/prisma.js";

export class ServiceDepartmentRepository {
  async listActive() {
    return prisma.serviceDepartment.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findById(id: number) {
    return prisma.serviceDepartment.findUnique({
      where: { id },
      include: {
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findByCode(code: string) {
    return prisma.serviceDepartment.findUnique({
      where: { code },
      include: {
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }
}

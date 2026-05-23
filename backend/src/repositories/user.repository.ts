import type { Prisma, Role, User } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  async listByRole(role: Role): Promise<Pick<User, "id" | "fullName" | "email" | "department">[]> {
    return prisma.user.findMany({
      where: { role },
      select: { id: true, fullName: true, email: true, department: true },
      orderBy: { fullName: "asc" },
    });
  }

  async listAll(): Promise<
    Pick<User, "id" | "fullName" | "email" | "department" | "role" | "createdAt">[]
  > {
    return prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        department: true,
        role: true,
        createdAt: true,
      },
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
    });
  }

  async countByRole(role: Role): Promise<number> {
    return prisma.user.count({ where: { role } });
  }

  async updateRole(id: string, role: Role): Promise<Pick<User, "id" | "fullName" | "email" | "department" | "role">> {
    return prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, fullName: true, email: true, department: true, role: true },
    });
  }

  async listIdsByRole(role: Role): Promise<string[]> {
    const rows = await prisma.user.findMany({
      where: { role },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  }

  async deleteById(id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.notification.deleteMany({ where: { userId: id } });
      await tx.comment.deleteMany({ where: { userId: id } });
      await tx.auditLog.deleteMany({ where: { actorId: id } });
      await tx.knowledgeBase.deleteMany({ where: { authorId: id } });
      await tx.incident.updateMany({ where: { technicianId: id }, data: { technicianId: null } });
      await tx.incident.deleteMany({ where: { creatorId: id } });
      await tx.user.delete({ where: { id } });
    });
  }
}

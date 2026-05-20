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

  async listIdsByRole(role: Role): Promise<string[]> {
    const rows = await prisma.user.findMany({
      where: { role },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  }
}

import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import bcrypt from "bcryptjs";
import { UserRepository } from "../repositories/user.repository.js";

export class UserService {
  constructor(private readonly users: UserRepository) {}

  async getProfile(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError(404, "User not found");
    }
    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  async listTechnicians() {
    return this.users.listByRole("TECHNICIAN");
  }

  async createTechnician(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, "Email already in use");
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    return this.users.create({
      fullName: input.fullName,
      email,
      passwordHash,
      role: "TECHNICIAN",
      department: input.department,
    });
  }

  async ensureTechnician(id: string): Promise<void> {
    const u = await this.users.findById(id);
    if (!u || u.role !== "TECHNICIAN") {
      throw new AppError(400, "Invalid technician");
    }
  }
}

export function assertRole(userRole: Role, allowed: Role[]): void {
  if (!allowed.includes(userRole)) {
    throw new AppError(403, "Forbidden");
  }
}

import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { getEnv } from "../config/env.js";
import { UserRepository } from "../repositories/user.repository.js";

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async registerEmployee(input: {
    fullName: string;
    email: string;
    password: string;
    department: string;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) {
      throw new AppError(409, "Email already registered");
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.users.create({
      fullName: input.fullName,
      email,
      passwordHash,
      role: "EMPLOYEE",
      department: input.department,
    });
    return this.issueToken(user);
  }

  async login(email: string, password: string) {
    const normalized = email.trim().toLowerCase();
    const user = await this.users.findByEmail(normalized);
    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new AppError(401, "Invalid credentials");
    }
    return this.issueToken(user);
  }

  private issueToken(user: { id: string; email: string; role: Role }) {
    const env = getEnv();
    const options = { expiresIn: env.JWT_EXPIRES_IN } as SignOptions;
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      options
    );
    return {
      token,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}

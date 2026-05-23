import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const DEMO_USERS: {
  fullName: string;
  email: string;
  role: Role;
  department: string;
}[] = [
  { fullName: "System Admin", email: "admin@sisms.local", role: Role.ADMIN, department: "IT" },
  { fullName: "Jane Technician", email: "tech@sisms.local", role: Role.TECHNICIAN, department: "IT Support" },
  { fullName: "Alex Technician", email: "tech1@sisms.local", role: Role.TECHNICIAN, department: "IT Support" },
  { fullName: "John Employee", email: "employee@sisms.local", role: Role.EMPLOYEE, department: "Finance" },
  { fullName: "Sam Employee", email: "employee1@sisms.local", role: Role.EMPLOYEE, department: "Finance" },
];

/** Upsert demo accounts used in tests and LoginPage (password: Password123!). */
export async function ensureDemoUsers(): Promise<void> {
  const passwordHash = await bcrypt.hash("Password123!", 10);
  for (const u of DEMO_USERS) {
    const email = u.email.trim().toLowerCase();
    await prisma.user.upsert({
      where: { email },
      create: { fullName: u.fullName, email, passwordHash, role: u.role, department: u.department },
      update: { fullName: u.fullName, passwordHash, role: u.role, department: u.department },
    });
  }
}

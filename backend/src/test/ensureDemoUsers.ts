import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

/**
 * Demo accounts (password: Password123!) used by the LoginPage shortcuts and
 * integration tests. They expose one account per "actor" in the new public
 * emergency-reporting workflow:
 *   - ADMIN role  → "موظف"  (approver/triage)
 *   - EMPLOYEE    → "مستخدم" (citizen reporter)
 *   - TECHNICIAN  → "جهة معنية" (agency, seeded separately in ensureOrgDepartments)
 */
const DEMO_USERS: {
  fullName: string;
  email: string;
  role: Role;
  department: string;
}[] = [
  { fullName: "System Admin", email: "admin@sisms.local", role: Role.ADMIN, department: "Operations" },
  {
    fullName: "موظف المعالجة — أحمد",
    email: "employee@sisms.local",
    role: Role.ADMIN,
    department: "غرفة العمليات",
  },
  {
    fullName: "Citizen — User",
    email: "user@sisms.local",
    role: Role.EMPLOYEE,
    department: "Citizen",
  },
  {
    fullName: "مستخدم تجريبي — سارة",
    email: "user2@sisms.local",
    role: Role.EMPLOYEE,
    department: "Citizen",
  },
];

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

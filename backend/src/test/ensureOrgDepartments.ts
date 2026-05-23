import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { ORG_DEPARTMENTS_SEED } from "../domain/org-departments.js";
import { prisma } from "../lib/prisma.js";

/** Upsert five org departments and one dedicated technician per department. */
export async function ensureOrgDepartments(): Promise<void> {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  for (const dept of ORG_DEPARTMENTS_SEED) {
    const email = dept.technician.email.trim().toLowerCase();
    const tech = await prisma.user.upsert({
      where: { email },
      create: {
        fullName: dept.technician.fullName,
        email,
        passwordHash,
        role: Role.TECHNICIAN,
        department: dept.technician.department,
      },
      update: {
        fullName: dept.technician.fullName,
        passwordHash,
        role: Role.TECHNICIAN,
        department: dept.technician.department,
      },
    });

    await prisma.serviceDepartment.upsert({
      where: { code: dept.code },
      create: {
        code: dept.code,
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        defaultTechnicianId: tech.id,
      },
      update: {
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        defaultTechnicianId: tech.id,
      },
    });
  }
}

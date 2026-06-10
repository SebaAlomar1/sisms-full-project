import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import {
  LEGACY_ORG_DEPARTMENT_CODES,
  ORG_DEPARTMENTS_SEED,
} from "../domain/org-departments.js";
import { prisma } from "../lib/prisma.js";

/**
 * Seed the five public emergency-response agencies plus one dedicated agency
 * user per authority. Legacy internal-department codes are deactivated so
 * existing installations transition cleanly.
 */
export async function ensureOrgDepartments(): Promise<void> {
  const passwordHash = await bcrypt.hash("Password123!", 10);

  for (const dept of ORG_DEPARTMENTS_SEED) {
    const email = dept.technician.email.trim().toLowerCase();
    const agencyUser = await prisma.user.upsert({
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
        defaultTechnicianId: agencyUser.id,
      },
      update: {
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        defaultTechnicianId: agencyUser.id,
      },
    });
  }

  await prisma.serviceDepartment.updateMany({
    where: { code: { in: [...LEGACY_ORG_DEPARTMENT_CODES] } },
    data: { isActive: false, defaultTechnicianId: null },
  });
}

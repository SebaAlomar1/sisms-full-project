import { PrismaClient, Role, IncidentPriority, IncidentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { formatKbArticleContent, KB_ARTICLES_SEED } from "../src/domain/kb-articles-data.js";
import { ORG_DEPARTMENTS_SEED } from "../src/domain/org-departments.js";
import { PUBLIC_EMERGENCY_CATEGORIES } from "../src/domain/categories.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.slaPolicy.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.aiAnalysis.deleteMany();
  await prisma.slaManagement.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.knowledgeBase.deleteMany();
  await prisma.category.deleteMany();
  await prisma.serviceDepartment.deleteMany();
  await prisma.slaPolicy.deleteMany();
  await prisma.user.deleteMany();

  await prisma.slaPolicy.create({
    data: {
      id: 1,
      hoursHigh: 24,
      hoursMedium: 72,
      hoursLow: 168,
      maxEscalationLevels: 3,
      cooldownHours: 24,
    },
  });

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // System admin — keeps the existing "admin@sisms.local" email so older
  // integrations still work, but conceptually plays the "موظف" approver role.
  const admin = await prisma.user.create({
    data: {
      fullName: "System Admin",
      email: "admin@sisms.local",
      passwordHash,
      role: Role.ADMIN,
      department: "Operations",
    },
  });

  // Dedicated approver account ("الموظف")
  const approver = await prisma.user.create({
    data: {
      fullName: "موظف المعالجة — أحمد",
      email: "employee@sisms.local",
      passwordHash,
      role: Role.ADMIN,
      department: "غرفة العمليات",
    },
  });

  // Citizen accounts ("المستخدم")
  const citizens = await Promise.all([
    prisma.user.create({
      data: {
        fullName: "Citizen — User",
        email: "user@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Citizen",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "مستخدم تجريبي — سارة",
        email: "user2@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Citizen",
      },
    }),
  ]);

  // Agencies ("الجهات المعنية") — one user + one service_department per authority
  const agencies = [] as { id: string; email: string; deptId: number; code: string }[];
  for (const dept of ORG_DEPARTMENTS_SEED) {
    const agencyUser = await prisma.user.create({
      data: {
        fullName: dept.technician.fullName,
        email: dept.technician.email,
        passwordHash,
        role: Role.TECHNICIAN,
        department: dept.technician.department,
      },
    });
    const serviceDept = await prisma.serviceDepartment.create({
      data: {
        code: dept.code,
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        isActive: true,
        defaultTechnicianId: agencyUser.id,
      },
    });
    agencies.push({ id: agencyUser.id, email: agencyUser.email, deptId: serviceDept.id, code: dept.code });
  }

  void agencies; // seeded for login + later assignment

  // Public-emergency categories: one per concerned-agency department. These
  // are the only categories the AI classifier is allowed to pick from (see
  // AiAnalysisService.classifyForNewIncident). Any other categories created
  // later by KB seeding remain in the DB but are filtered out at AI time.
  const categoryByCode = new Map<string, { id: number; name: string }>();
  for (const c of PUBLIC_EMERGENCY_CATEGORIES) {
    const created = await prisma.category.create({
      data: { name: c.name, description: c.description },
    });
    categoryByCode.set(c.code, created);
  }
  const electricityCat = categoryByCode.get("ELECTRICITY")!;

  const kbCategoryByName = new Map(
    [...categoryByCode.values()].map((c) => [c.name, c.id] as const)
  );

  for (const article of KB_ARTICLES_SEED) {
    const categoryId = kbCategoryByName.get(article.categoryName);
    if (!categoryId) {
      throw new Error(`Missing public-emergency category for KB article: ${article.categoryName}`);
    }
    await prisma.knowledgeBase.create({
      data: {
        title: article.title,
        content: formatKbArticleContent(article),
        categoryId,
        authorId: approver.id,
        isPublished: true,
      },
    });
  }

  // Sample pending citizen report so the approver dashboard has something to act on.
  // No serviceDepartmentId yet — the approver picks the department.
  const sample = await prisma.incident.create({
    data: {
      title: "انقطاع التيار الكهربائي في الحي",
      description: "انقطعت الكهرباء عن أكثر من 20 منزلًا في الحي منذ ساعة، ولا توجد عاصفة.",
      location: "حي النصر، شارع 12",
      priority: IncidentPriority.HIGH,
      status: IncidentStatus.NEW,
      creatorId: citizens[0].id,
      categoryId: electricityCat.id,
    },
  });

  await prisma.slaManagement.create({
    data: {
      incidentId: sample.id,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      escalationLevel: 0,
      isEscalated: false,
    },
  });

  await prisma.aiAnalysis.create({
    data: {
      incidentId: sample.id,
      predictedCategoryId: electricityCat.id,
      confidenceScore: 0.93,
    },
  });

  void approver;

  // eslint-disable-next-line no-console
  console.log("Seed complete", {
    admin: admin.email,
    approver: approver.email,
    citizens: citizens.map((c) => c.email),
    agencies: agencies.map((a) => a.email),
    samplePendingReport: sample.id,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

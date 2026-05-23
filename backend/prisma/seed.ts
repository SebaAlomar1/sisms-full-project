import { PrismaClient, Role, IncidentPriority, IncidentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { formatKbArticleContent, KB_ARTICLES_SEED } from "./kb-articles-data.js";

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

  const admin = await prisma.user.create({
    data: {
      fullName: "System Admin",
      email: "admin@sisms.local",
      passwordHash,
      role: Role.ADMIN,
      department: "IT",
    },
  });

  const technicians = await Promise.all([
    prisma.user.create({
      data: {
        fullName: "Jane Technician",
        email: "tech@sisms.local",
        passwordHash,
        role: Role.TECHNICIAN,
        department: "IT Support",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Alex Technician",
        email: "tech1@sisms.local",
        passwordHash,
        role: Role.TECHNICIAN,
        department: "IT Support",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Omar Al-Rashid",
        email: "tech2@sisms.local",
        passwordHash,
        role: Role.TECHNICIAN,
        department: "Network Operations",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Sara Hassan",
        email: "tech3@sisms.local",
        passwordHash,
        role: Role.TECHNICIAN,
        department: "Desktop Support",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Khalid Mansour",
        email: "tech4@sisms.local",
        passwordHash,
        role: Role.TECHNICIAN,
        department: "Infrastructure",
      },
    }),
  ]);

  const employees = await Promise.all([
    prisma.user.create({
      data: {
        fullName: "John Employee",
        email: "employee@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Finance",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Sam Employee",
        email: "employee1@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Finance",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Layla Ahmad",
        email: "employee2@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Human Resources",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Youssef Karim",
        email: "employee3@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Marketing",
      },
    }),
    prisma.user.create({
      data: {
        fullName: "Nour Saleh",
        email: "employee4@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Operations",
      },
    }),
  ]);

  const tech = technicians[0];
  const employee = employees[0];

  const [hardware, network, software] = await Promise.all([
    prisma.category.create({
      data: { name: "Hardware", description: "Desks, laptops, peripherals" },
    }),
    prisma.category.create({
      data: { name: "Network", description: "Wi-Fi, VPN, connectivity" },
    }),
    prisma.category.create({
      data: { name: "Software", description: "Applications and OS issues" },
    }),
  ]);

  const kbCategoryIds = new Map<string, number>();
  for (const article of KB_ARTICLES_SEED) {
    if (!kbCategoryIds.has(article.categoryName)) {
      const cat = await prisma.category.create({
        data: { name: article.categoryName, description: article.categoryDescription },
      });
      kbCategoryIds.set(article.categoryName, cat.id);
    }
  }

  for (const article of KB_ARTICLES_SEED) {
    await prisma.knowledgeBase.create({
      data: {
        title: article.title,
        content: formatKbArticleContent(article.problem, article.steps),
        categoryId: kbCategoryIds.get(article.categoryName)!,
        authorId: tech.id,
        isPublished: true,
      },
    });
  }

  const networkKb = await prisma.knowledgeBase.findFirst({
    where: { title: "الإنترنت لا يعمل رغم الاتصال" },
  });

  await prisma.knowledgeBase.create({
    data: {
      title: "Printer offline checklist (draft)",
      content: "Step 1: Check cable.\nStep 2: Restart print spooler.\nThis article is a draft for admin approval testing.",
      categoryId: hardware.id,
      authorId: tech.id,
      isPublished: false,
    },
  });

  const incident = await prisma.incident.create({
    data: {
      title: "VPN not connecting from office",
      description: "Urgent: VPN fails on laptop after update",
      location: "Building A",
      priority: IncidentPriority.HIGH,
      status: IncidentStatus.NEW,
      creatorId: employee.id,
      technicianId: tech.id,
      categoryId: network.id,
    },
  });

  await prisma.slaManagement.create({
    data: {
      incidentId: incident.id,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      escalationLevel: 0,
      isEscalated: false,
    },
  });

  await prisma.slaPolicy.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      hoursHigh: 24,
      hoursMedium: 72,
      hoursLow: 168,
      maxEscalationLevels: 3,
      cooldownHours: 24,
    },
    update: {},
  });

  await prisma.aiAnalysis.create({
    data: {
      incidentId: incident.id,
      predictedCategoryId: network.id,
      confidenceScore: 0.91,
      suggestedKbId: networkKb?.id ?? null,
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seed complete", {
    admin: admin.email,
    technicians: technicians.length,
    employees: employees.length,
    sampleTech: tech.email,
    sampleEmployee: employee.email,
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

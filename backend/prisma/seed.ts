import { PrismaClient, Role, IncidentPriority, IncidentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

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

  const [admin, tech, employee] = await Promise.all([
    prisma.user.create({
      data: {
        fullName: "System Admin",
        email: "admin@sisms.local",
        passwordHash,
        role: Role.ADMIN,
        department: "IT",
      },
    }),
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
        fullName: "John Employee",
        email: "employee@sisms.local",
        passwordHash,
        role: Role.EMPLOYEE,
        department: "Finance",
      },
    }),
  ]);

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

  const kb = await prisma.knowledgeBase.create({
    data: {
      title: "Reset your VPN profile",
      content: "Open settings and tap reset VPN...",
      categoryId: network.id,
      authorId: tech.id,
      isPublished: true,
    },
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
      suggestedKbId: kb.id,
    },
  });

  // eslint-disable-next-line no-console
  console.log("Seed complete", { admin: admin.email, tech: tech.email, employee: employee.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

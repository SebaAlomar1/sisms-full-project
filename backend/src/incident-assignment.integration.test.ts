import { describe, expect, it } from "vitest";

import request from "supertest";

import { createExpressApp } from "./app.js";

import { buildDependencies } from "./bootstrap/container.js";

import { prisma } from "./lib/prisma.js";



async function login(app: ReturnType<typeof createExpressApp>, email: string): Promise<string> {

  const res = await request(app)

    .post("/api/auth/login")

    .send({ email, password: "Password123!" });

  expect(res.status).toBe(200);

  return res.body.token as string;

}



describe("Department routing and technician visibility", () => {

  const app = createExpressApp(buildDependencies(null));



  it("routes incident to department technician and keeps visible after resolve", async () => {

    const employee = await prisma.user.findUnique({ where: { email: "employee@sisms.local" } });

    const admin = await prisma.user.findUnique({ where: { email: "admin@sisms.local" } });

    const itDept = await prisma.serviceDepartment.findUnique({ where: { code: "IT" } });

    const itTech = await prisma.user.findUnique({ where: { email: "tech-it@sisms.local" } });

    const category = await prisma.category.findFirst();

    expect(employee).toBeTruthy();

    expect(admin).toBeTruthy();

    expect(itDept?.defaultTechnicianId).toBeTruthy();

    expect(itTech).toBeTruthy();

    expect(category).toBeTruthy();



    const employeeToken = await login(app, "employee@sisms.local");

    const adminToken = await login(app, "admin@sisms.local");

    const techToken = await login(app, "tech-it@sisms.local");



    const createRes = await request(app)

      .post("/api/incidents")

      .set("Authorization", `Bearer ${employeeToken}`)

      .send({

        title: `Dept route test ${Date.now()}`,

        description: "Routed by department",

        location: "HQ",

        serviceDepartmentId: itDept!.id,

      });

    expect(createRes.status).toBe(201);

    const incidentId = createRes.body.incident.id as number;

    expect(createRes.body.incident.technicianId).toBe(itTech!.id);

    expect(createRes.body.incident.status).toBe("IN_PROGRESS");



    const otherTechList = await request(app)

      .get("/api/incidents")

      .set("Authorization", `Bearer ${await login(app, "tech-finance@sisms.local")}`);

    expect(otherTechList.status).toBe(200);

    const otherIds = (otherTechList.body as { id: number }[]).map((r) => r.id);

    expect(otherIds).not.toContain(incidentId);



    const techList = await request(app)

      .get("/api/incidents")

      .set("Authorization", `Bearer ${techToken}`);

    expect(techList.status).toBe(200);

    expect((techList.body as { id: number }[]).map((r) => r.id)).toContain(incidentId);



    const resolveRes = await request(app)

      .patch(`/api/incidents/${incidentId}/status`)

      .set("Authorization", `Bearer ${techToken}`)

      .send({ status: "RESOLVED", resolutionSummary: "تم إصلاح المشكلة واختبار الاتصال." });

    expect(resolveRes.status).toBe(200);

    expect(resolveRes.body.status).toBe("RESOLVED");



    const closeRes = await request(app)

      .patch(`/api/incidents/${incidentId}/status`)

      .set("Authorization", `Bearer ${techToken}`)

      .send({

        status: "CLOSED",

        resolutionSummary: "أغلقت البلاغ بعد التأكد من عمل الحل لدى الموظف.",

      });

    expect(closeRes.status).toBe(200);

    expect(closeRes.body.status).toBe("CLOSED");



    const adminListAfter = await request(app)

      .get("/api/incidents")

      .set("Authorization", `Bearer ${adminToken}`);

    expect(adminListAfter.status).toBe(200);

    const row = (adminListAfter.body as { id: number; status: string }[]).find((r) => r.id === incidentId);

    expect(row).toBeUndefined();



    const adminStatusAttempt = await request(app)

      .patch(`/api/incidents/${incidentId}/status`)

      .set("Authorization", `Bearer ${adminToken}`)

      .send({ status: "IN_PROGRESS" });

    expect(adminStatusAttempt.status).toBe(403);



    await prisma.slaManagement.deleteMany({ where: { incidentId } });

    await prisma.auditLog.deleteMany({ where: { incidentId } });

    await prisma.incident.delete({ where: { id: incidentId } });

  });

});



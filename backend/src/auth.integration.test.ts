import { describe, expect, it } from "vitest";
import request from "supertest";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";

describe("Auth login", () => {
  const app = createExpressApp(buildDependencies(null));

  const cases = [
    { email: "admin@sisms.local", role: "ADMIN" },
    { email: "tech@sisms.local", role: "TECHNICIAN" },
    { email: "employee@sisms.local", role: "EMPLOYEE" },
  ];

  for (const { email, role } of cases) {
    it(`POST /api/auth/login accepts ${role} (${email})`, async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "Password123!" });

      expect(res.status).toBe(200);
      expect(res.body.user.role).toBe(role);
      expect(res.body.user.email).toBe(email);
      expect(res.body.token).toBeTruthy();
    });
  }

  it("rejects unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "missing@sisms.local", password: "Password123!" });
    expect(res.status).toBe(401);
  });
});

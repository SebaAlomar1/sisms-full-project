import { describe, expect, it } from "vitest";

import request from "supertest";

import { createExpressApp } from "./app.js";

import { buildDependencies } from "./bootstrap/container.js";



describe("Auth login", () => {

  const app = createExpressApp(buildDependencies(null));



  const cases = [

    { email: "admin@sisms.local", role: "ADMIN" },

    { email: "employee@sisms.local", role: "ADMIN" },

    { email: "user@sisms.local", role: "EMPLOYEE" },

    { email: "tech@sisms.local", role: "TECHNICIAN" },

  ];



  for (const { email, role } of cases) {

    it(`POST /api/auth/login accepts ${role} (${email})`, async () => {

      const agent = request.agent(app);

      const res = await agent

        .post("/api/auth/login")

        .send({ email, password: "Password123!" });



      expect(res.status).toBe(200);

      expect(res.body.user.role).toBe(role);

      expect(res.body.user.email).toBe(email);

      expect(res.body.token).toBeUndefined();

      expect(res.headers["set-cookie"]).toBeDefined();



      const me = await agent.get("/api/users/me");

      expect(me.status).toBe(200);

      expect(me.body.email).toBe(email);

    });

  }



  it("rejects unknown email", async () => {

    const res = await request(app)

      .post("/api/auth/login")

      .send({ email: "missing@sisms.local", password: "Password123!" });

    expect(res.status).toBe(401);

  });



  it("POST /api/auth/logout clears session cookie", async () => {

    const agent = request.agent(app);

    await agent.post("/api/auth/login").send({ email: "admin@sisms.local", password: "Password123!" });



    const logout = await agent.post("/api/auth/logout");

    expect(logout.status).toBe(204);



    const me = await agent.get("/api/users/me");

    expect(me.status).toBe(401);

  });

});


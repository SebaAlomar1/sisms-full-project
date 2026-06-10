import { describe, expect, it } from "vitest";

import request from "supertest";

import type { Agent } from "supertest";

import { createExpressApp } from "./app.js";

import { buildDependencies } from "./bootstrap/container.js";



async function loginAgent(

  app: ReturnType<typeof createExpressApp>,

  email: string

): Promise<Agent> {

  const agent = request.agent(app);

  const res = await agent.post("/api/auth/login").send({ email, password: "Password123!" });

  expect(res.status).toBe(200);

  return agent;

}



describe("System smoke", () => {

  const app = createExpressApp(buildDependencies(null));



  it("citizen can list their reports and search knowledge base", async () => {

    const agent = await loginAgent(app, "user@sisms.local");

    const incidents = await agent.get("/api/incidents");

    expect(incidents.status).toBe(200);

    expect(Array.isArray(incidents.body)).toBe(true);



    const kb = await request(app).get("/api/knowledge-base/search").query({ q: "انترنت" });

    expect(kb.status).toBe(200);

    expect(Array.isArray(kb.body)).toBe(true);

    const overview = await request(app).get("/api/knowledge-base/overview");

    expect(overview.status).toBe(200);

    expect(overview.body.stats.articleCount).toBeGreaterThan(0);

    expect(Array.isArray(overview.body.articles)).toBe(true);

    expect(Array.isArray(overview.body.categories)).toBe(true);

  });



  it("agency (technician) can list incidents and kb categories", async () => {

    const agent = await loginAgent(app, "agency-electricity@sisms.local");

    const incidents = await agent.get("/api/incidents");

    expect(incidents.status).toBe(200);



    const cats = await agent.get("/api/knowledge-base/categories");

    expect(cats.status).toBe(200);

    expect(Array.isArray(cats.body)).toBe(true);

  });



  it("admin can list kb drafts and notifications", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const drafts = await agent.get("/api/knowledge-base/drafts");

    expect(drafts.status).toBe(200);

    expect(Array.isArray(drafts.body)).toBe(true);



    const notes = await agent.get("/api/system/notifications");

    expect(notes.status).toBe(200);

    expect(Array.isArray(notes.body)).toBe(true);

  });



  it("GET /api/users/me returns profile for logged-in user", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const me = await agent.get("/api/users/me");

    expect(me.status).toBe(200);

    expect(me.body.email).toBe("admin@sisms.local");

    expect(me.body.role).toBe("ADMIN");

  });



  it("GET /api/incidents?page=1 returns paged payload for admin", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 5 });

    expect(res.status).toBe(200);

    expect(res.body).toMatchObject({

      page: 1,

      pageSize: 5,

    });

    expect(Array.isArray(res.body.items)).toBe(true);

    expect(typeof res.body.total).toBe("number");

    if (res.body.items.length > 0) {

      expect(res.body.items[0]).toHaveProperty("id");

      expect(res.body.items[0]).toHaveProperty("title");

    }

  });



  it("GET /api/incidents/recent returns a bounded list for dashboards", async () => {

    const agent = await loginAgent(app, "admin@sisms.local");

    const res = await agent.get("/api/incidents/recent").query({ limit: 3 });

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body)).toBe(true);

    expect(res.body.length).toBeLessThanOrEqual(3);

  });



  it("citizen paged list supports search and sort", async () => {

    const agent = await loginAgent(app, "user@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 10, sort: "oldest" });

    expect(res.status).toBe(200);

    expect(res.body).toMatchObject({ page: 1, pageSize: 10 });

    expect(Array.isArray(res.body.items)).toBe(true);

  });



  it("agency paged list returns items for technician", async () => {

    const agent = await loginAgent(app, "agency-electricity@sisms.local");

    const res = await agent.get("/api/incidents").query({ page: 1, pageSize: 5 });

    expect(res.status).toBe(200);

    expect(Array.isArray(res.body.items)).toBe(true);

    expect(typeof res.body.total).toBe("number");

  });

});


import { describe, expect, it } from "vitest";
import request from "supertest";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";

async function login(
  app: ReturnType<typeof createExpressApp>,
  email: string
): Promise<string> {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password123!" });
  expect(res.status).toBe(200);
  return res.body.token as string;
}

describe("System smoke", () => {
  const app = createExpressApp(buildDependencies(null));

  it("employee can list own incidents and search knowledge base", async () => {
    const token = await login(app, "employee@sisms.local");
    const incidents = await request(app).get("/api/incidents").set("Authorization", `Bearer ${token}`);
    expect(incidents.status).toBe(200);
    expect(Array.isArray(incidents.body)).toBe(true);

    const kb = await request(app).get("/api/knowledge-base/search").query({ q: "انترنت" });
    expect(kb.status).toBe(200);
    expect(Array.isArray(kb.body)).toBe(true);
  });

  it("technician can list incidents and kb categories", async () => {
    const token = await login(app, "tech@sisms.local");
    const incidents = await request(app).get("/api/incidents").set("Authorization", `Bearer ${token}`);
    expect(incidents.status).toBe(200);

    const cats = await request(app)
      .get("/api/knowledge-base/categories")
      .set("Authorization", `Bearer ${token}`);
    expect(cats.status).toBe(200);
    expect(Array.isArray(cats.body)).toBe(true);
  });

  it("admin can list kb drafts and notifications", async () => {
    const token = await login(app, "admin@sisms.local");
    const drafts = await request(app)
      .get("/api/knowledge-base/drafts")
      .set("Authorization", `Bearer ${token}`);
    expect(drafts.status).toBe(200);
    expect(Array.isArray(drafts.body)).toBe(true);

    const notes = await request(app)
      .get("/api/system/notifications")
      .set("Authorization", `Bearer ${token}`);
    expect(notes.status).toBe(200);
    expect(Array.isArray(notes.body)).toBe(true);
  });

  it("GET /api/users/me returns profile for logged-in user", async () => {
    const token = await login(app, "admin@sisms.local");
    const me = await request(app).get("/api/users/me").set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe("admin@sisms.local");
    expect(me.body.role).toBe("ADMIN");
  });
});

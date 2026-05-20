import { afterAll } from "vitest";
import { disconnectPrisma } from "../lib/prisma.js";
import { ensureTestEnv } from "./env.js";

ensureTestEnv();

afterAll(async () => {
  await disconnectPrisma();
});

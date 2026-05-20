import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(10),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  CORS_ORIGINS: z.string().default("http://localhost:5173,http://127.0.0.1:5173"),
  /** `stub` = basic keyword rules; `enhanced` = richer heuristics (no external API). */
  AI_PROVIDER: z.enum(["stub", "enhanced"]).default("stub"),
  /** Stop escalating after this many steps (each step requires due breach + cooldown). */
  SLA_MAX_ESCALATION_LEVELS: z.coerce.number().int().min(1).max(10).default(3),
  /** Minimum hours between escalation steps for the same incident SLA row. */
  SLA_ESCALATION_COOLDOWN_HOURS: z.coerce.number().min(1).max(168).default(24),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment: ${JSON.stringify(msg)}`);
  }
  cached = parsed.data;
  return cached;
}

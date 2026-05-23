import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(10),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  CORS_ORIGINS: z.string().default("http://localhost:5173,http://127.0.0.1:5173"),
  /**
   * `stub` | `enhanced` = local rules (no API).
   * `gemini` = Google AI Studio (Gemini); requires GOOGLE_AI_API_KEY; falls back to enhanced on API errors.
   */
  AI_PROVIDER: z.enum(["stub", "enhanced", "gemini"]).default("stub"),
  /** Google AI Studio API key — never commit; set in backend/.env only. */
  GOOGLE_AI_API_KEY: z.string().optional(),
  /** Gemini model id, e.g. gemini-2.0-flash or gemini-1.5-flash */
  GEMINI_MODEL: z.string().default("gemini-2.0-flash"),
  /** When `false`, API process does not run SLA cron (use worker:sla instead). Escalation policy lives in DB `sla_policy`. */
  SLA_CRON_IN_API: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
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

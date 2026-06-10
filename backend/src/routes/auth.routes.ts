import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { clearAuthCookie, setAuthCookie } from "../auth/auth-cookies.js";
import { AuthService } from "../services/auth.service.js";
import { validateBody } from "../middleware/validate.middleware.js";

const registerSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  department: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });

  router.post(
    "/register",
    limiter,
    validateBody(registerSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.registerEmployee(req.body);
        setAuthCookie(res, result.token);
        res.status(201).json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/login",
    limiter,
    validateBody(loginSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await authService.login(req.body.email, req.body.password);
        setAuthCookie(res, result.token);
        res.json({ user: result.user });
      } catch (e) {
        next(e);
      }
    }
  );

  router.post("/logout", (_req: Request, res: Response) => {
    clearAuthCookie(res);
    res.status(204).send();
  });

  return router;
}

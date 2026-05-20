import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { DashboardService } from "../services/dashboard.service.js";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { SlaPolicyService } from "../services/sla-policy.service.js";
import { AppError } from "../errors/AppError.js";

const slaPolicySchema = z.object({
  hoursHigh: z.coerce.number().int().min(1).max(720),
  hoursMedium: z.coerce.number().int().min(1).max(720),
  hoursLow: z.coerce.number().int().min(1).max(720),
  maxEscalationLevels: z.coerce.number().int().min(1).max(10),
  cooldownHours: z.coerce.number().int().min(1).max(168),
});

export function createSystemRouter(
  dashboardService: DashboardService,
  notifications: NotificationRepository,
  slaPolicyService: SlaPolicyService
): Router {
  const router = Router();

  router.get(
    "/dashboard",
    authMiddleware,
    requireRoles("ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const data = await dashboardService.getDashboard();
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/sla-policy",
    authMiddleware,
    requireRoles("ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const data = await slaPolicyService.getDto();
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/sla-policy",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(slaPolicySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const data = await slaPolicyService.update(req.body as z.infer<typeof slaPolicySchema>);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/notifications",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await notifications.listUnreadForUser(req.user!.sub);
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/notifications/:id/read",
    authMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const result = await notifications.markRead(id, req.user!.sub);
        if (result.count === 0) {
          throw new AppError(404, "Notification not found");
        }
        res.json({ ok: true });
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}

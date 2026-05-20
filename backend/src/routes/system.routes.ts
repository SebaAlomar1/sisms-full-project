import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { DashboardService } from "../services/dashboard.service.js";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { AppError } from "../errors/AppError.js";

export function createSystemRouter(
  dashboardService: DashboardService,
  notifications: NotificationRepository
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

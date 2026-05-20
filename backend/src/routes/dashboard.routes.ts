import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { DashboardService } from "../services/dashboard.service.js";

export function createDashboardRouter(dashboardService: DashboardService): Router {
  const router = Router();

  router.get(
    "/summary",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const userId = req.user!.sub;
        const role = req.user!.role;
        const data = await dashboardService.getRoleSummary(userId, role);
        res.json(data);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}

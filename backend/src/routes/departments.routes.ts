import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import type { ServiceDepartmentRepository } from "../repositories/service-department.repository.js";

export function createDepartmentsRouter(departments: ServiceDepartmentRepository): Router {
  const router = Router();

  router.get(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await departments.listActive();
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}

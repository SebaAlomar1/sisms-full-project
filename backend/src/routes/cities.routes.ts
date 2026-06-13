import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import type { CityService } from "../services/city.service.js";

const missingCitySchema = z.object({
  requestedCityName: z.string().trim().min(1).max(120),
});

export function createCitiesRouter(cities: CityService): Router {
  const router = Router();

  router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const list = await cities.listActive();
      res.json(list);
    } catch (e) {
      next(e);
    }
  });

  router.get("/my-request-status", authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = await cities.getMyCityRequestStatus(req.user!.sub, req.user!.role);
      res.json(status);
    } catch (e) {
      next(e);
    }
  });

  router.post(
    "/missing-request",
    authMiddleware,
    validateBody(missingCitySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const body = req.body as z.infer<typeof missingCitySchema>;
        const result = await cities.reportMissingCity(req.user!.sub, body.requestedCityName);
        res.json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}

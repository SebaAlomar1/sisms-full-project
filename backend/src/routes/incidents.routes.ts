import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { IncidentStatus, IncidentPriority } from "@prisma/client";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRoles } from "../middleware/rbac.middleware.js";
import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import { IncidentService } from "../services/incident.service.js";
import { CommentService } from "../services/comment.service.js";
import { AttachmentService } from "../services/attachment.service.js";
import { UserService } from "../services/user.service.js";
import { AppError } from "../errors/AppError.js";

const createIncidentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  serviceDepartmentId: z.coerce.number().int().positive(),
});

const listQuerySchema = z.object({
  status: z.nativeEnum(IncidentStatus).optional(),
  priority: z.nativeEnum(IncidentPriority).optional(),
  categoryId: z.coerce.number().int().optional(),
});

const statusSchema = z.object({
  status: z.nativeEnum(IncidentStatus),
  resolutionSummary: z.string().min(10).optional(),
});

const assignSchema = z.object({
  technicianId: z.string().uuid(),
});

const commentSchema = z.object({
  text: z.string().min(1),
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

export function createIncidentsRouter(
  incidentService: IncidentService,
  commentService: CommentService,
  attachmentService: AttachmentService,
  userService: UserService
): Router {
  const router = Router();

  router.post(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE"),
    validateBody(createIncidentSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await incidentService.createForEmployee(req.user!.sub, req.body);
        res.status(201).json(result);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateQuery(listQuerySchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const list = await incidentService.listForUser(
          req.user!.sub,
          req.user!.role,
          req.validatedQuery as z.infer<typeof listQuerySchema>
        );
        res.json(list);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const detail = await incidentService.getDetailForUser(id, req.user!.sub, req.user!.role);
        res.json(detail);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/status",
    authMiddleware,
    requireRoles("TECHNICIAN"),
    validateBody(statusSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const updated = await incidentService.updateStatus(
          id,
          req.user!.sub,
          req.user!.role,
          req.body.status,
          { resolutionSummary: req.body.resolutionSummary }
        );
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.patch(
    "/:id/assign",
    authMiddleware,
    requireRoles("ADMIN"),
    validateBody(assignSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        await userService.ensureTechnician(req.body.technicianId);
        const updated = await incidentService.assignTechnician(id, req.user!.sub, req.body.technicianId);
        res.json(updated);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id/comments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const comments = await commentService.list(id, req.user!.sub, req.user!.role);
        res.json(comments);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/:id/comments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    validateBody(commentSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new Error("Invalid id");
        const comment = await commentService.add(id, req.user!.sub, req.user!.role, req.body.text);
        res.status(201).json(comment);
      } catch (e) {
        next(e);
      }
    }
  );

  router.get(
    "/:id/attachments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const rows = await attachmentService.list(id, req.user!.sub, req.user!.role);
        res.json(rows);
      } catch (e) {
        next(e);
      }
    }
  );

  router.post(
    "/:id/attachments",
    authMiddleware,
    requireRoles("EMPLOYEE", "TECHNICIAN", "ADMIN"),
    upload.single("file"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) throw new AppError(400, "Invalid id");
        const row = await attachmentService.add(id, req.user!.sub, req.user!.role, req.file);
        res.status(201).json(row);
      } catch (e) {
        next(e);
      }
    }
  );

  return router;
}

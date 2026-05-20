import type { IncidentStatus, Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { IncidentRepository, type IncidentListFilters } from "../repositories/incident.repository.js";
import { CommentRepository } from "../repositories/comment.repository.js";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";
import { AiAnalysisService } from "./ai-analysis.service.js";
import { SlaService } from "./sla.service.js";
import { AuditService } from "./audit.service.js";
import { NotificationService } from "./notification.service.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";
import { canTransition } from "../domain/incident-status-machine.js";

export class IncidentService {
  constructor(
    private readonly incidents: IncidentRepository,
    private readonly comments: CommentRepository,
    private readonly auditLogs: AuditLogRepository,
    private readonly ai: AiAnalysisService,
    private readonly sla: SlaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationService,
    private readonly realtime: IRealTimeEmitter
  ) {}

  async createForEmployee(
    employeeId: string,
    input: { title: string; description: string; location: string }
  ) {
    const classified = await this.ai.classifyForNewIncident(input.title, input.description);

    const incident = await this.incidents.create({
      title: input.title,
      description: input.description,
      location: input.location,
      priority: classified.suggestedPriority,
      status: "NEW",
      category: { connect: { id: classified.predictedCategoryId } },
      creator: { connect: { id: employeeId } },
    });

    await this.ai.persistForIncident(incident.id, classified);
    await this.sla.ensureSlaForIncident(incident.id, incident.createdAt, incident.priority);
    await this.audit.logIncidentAction(incident.id, employeeId, "INCIDENT_CREATED", null, incident.title);

    return this.getDetailForUser(incident.id, employeeId, "EMPLOYEE");
  }

  async listForUser(userId: string, role: Role, filters: IncidentListFilters) {
    if (role === "ADMIN") {
      return this.incidents.listForAdmin(filters);
    }
    if (role === "TECHNICIAN") {
      return this.incidents.listForTechnician(userId, filters);
    }
    return this.incidents.listForEmployee(userId, filters);
  }

  async getDetailForUser(incidentId: number, userId: string, role: Role) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    this.assertIncidentAccess(incident, userId, role);

    const [commentTimeline, auditTimeline] = await Promise.all([
      this.comments.listByIncident(incidentId),
      this.auditLogs.listByIncident(incidentId),
    ]);

    const timeline = [
      ...commentTimeline.map((c) => ({
        type: "COMMENT" as const,
        at: c.createdAt,
        payload: c,
      })),
      ...auditTimeline.map((a) => ({
        type: "AUDIT" as const,
        at: a.createdAt,
        payload: a,
      })),
    ].sort((a, b) => a.at.getTime() - b.at.getTime());

    return { incident, timeline };
  }

  async updateStatus(incidentId: number, actorId: string, role: Role, nextStatus: IncidentStatus) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (role === "EMPLOYEE") {
      throw new AppError(403, "Employees cannot change status");
    }
    if (role === "TECHNICIAN" && incident.technicianId !== actorId) {
      throw new AppError(403, "Not assigned to this incident");
    }
    if (!canTransition(incident.status, nextStatus)) {
      throw new AppError(400, `Invalid status transition ${incident.status} -> ${nextStatus}`);
    }
    const prev = incident.status;
    const data: { status: IncidentStatus; resolvedAt?: Date | null } = { status: nextStatus };
    if (nextStatus === "RESOLVED") {
      data.resolvedAt = new Date();
    }
    if (nextStatus === "IN_PROGRESS" && incident.status === "RESOLVED") {
      data.resolvedAt = null;
    }
    const updated = await this.incidents.update(incidentId, data);
    await this.audit.logIncidentAction(incidentId, actorId, "STATUS_CHANGE", prev, nextStatus);
    await this.notifications.onStatusChanged(updated, actorId);
    this.realtime.emitToIncident(incidentId, "incident:updated", { status: nextStatus });
    return this.incidents.findById(incidentId);
  }

  async assignTechnician(incidentId: number, adminId: string, technicianId: string) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    const prev = incident.technicianId;
    const updated = await this.incidents.update(incidentId, {
      technician: { connect: { id: technicianId } },
    });
    await this.audit.logIncidentAction(incidentId, adminId, "ASSIGNMENT", prev ?? "none", technicianId);
    await this.notifications.onIncidentAssigned(updated, technicianId);
    this.realtime.emitToIncident(incidentId, "incident:updated", { technicianId });
    return updated;
  }

  assertIncidentAccess(
    incident: { creatorId: string; technicianId: string | null },
    userId: string,
    role: Role
  ): void {
    if (role === "ADMIN") return;
    if (role === "EMPLOYEE" && incident.creatorId === userId) return;
    if (role === "TECHNICIAN" && incident.technicianId === userId) return;
    throw new AppError(403, "Forbidden");
  }
}

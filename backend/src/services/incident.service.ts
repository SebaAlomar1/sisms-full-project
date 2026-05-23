import type { IncidentStatus, Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { IncidentRepository, type IncidentListFilters } from "../repositories/incident.repository.js";
import { ServiceDepartmentRepository } from "../repositories/service-department.repository.js";
import { CommentRepository } from "../repositories/comment.repository.js";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";
import { AiAnalysisService } from "./ai-analysis.service.js";
import { SlaService } from "./sla.service.js";
import { AuditService } from "./audit.service.js";
import { UserRepository } from "../repositories/user.repository.js";
import { NotificationService } from "./notification.service.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";
import { broadcastIncidentUpdate } from "./incident-realtime-sync.js";
import { technicianCanAccessIncident } from "../domain/incident-access.js";
import { canTransition } from "../domain/incident-status-machine.js";

export class IncidentService {
  constructor(
    private readonly incidents: IncidentRepository,
    private readonly departments: ServiceDepartmentRepository,
    private readonly comments: CommentRepository,
    private readonly auditLogs: AuditLogRepository,
    private readonly ai: AiAnalysisService,
    private readonly sla: SlaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationService,
    private readonly realtime: IRealTimeEmitter,
    private readonly users: UserRepository
  ) {}

  async createForEmployee(
    employeeId: string,
    input: { title: string; description: string; location: string; serviceDepartmentId: number }
  ) {
    const dept = await this.departments.findById(input.serviceDepartmentId);
    if (!dept || !dept.isActive) {
      throw new AppError(400, "Invalid service department");
    }
    if (!dept.defaultTechnicianId) {
      throw new AppError(400, "No technician configured for this department");
    }

    const classified = await this.ai.classifyForNewIncident(input.title, input.description);
    const technicianId = dept.defaultTechnicianId;

    const incident = await this.incidents.create({
      title: input.title,
      description: input.description,
      location: input.location,
      priority: classified.suggestedPriority,
      status: "IN_PROGRESS",
      category: { connect: { id: classified.predictedCategoryId } },
      serviceDepartment: { connect: { id: dept.id } },
      creator: { connect: { id: employeeId } },
      technician: { connect: { id: technicianId } },
    });

    await this.ai.persistForIncident(incident.id, classified);
    await this.sla.ensureSlaForIncident(incident.id, incident.createdAt, incident.priority);
    await this.audit.logIncidentAction(incident.id, employeeId, "INCIDENT_CREATED", null, incident.title);
    await this.audit.logIncidentAction(
      incident.id,
      employeeId,
      "DEPARTMENT_ROUTE",
      null,
      `${dept.code} → ${technicianId}`
    );
    await this.audit.logIncidentAction(incident.id, employeeId, "ASSIGNMENT", "none", technicianId);
    await this.audit.logIncidentAction(incident.id, employeeId, "STATUS_CHANGE", "NEW", "IN_PROGRESS");

    const full = await this.incidents.findById(incident.id);
    if (!full) {
      throw new AppError(500, "Failed to load created incident");
    }

    await this.notifications.onIncidentCreated(full);
    await this.notifications.onIncidentAssigned(full, technicianId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, employeeId);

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

  async updateStatus(
    incidentId: number,
    actorId: string,
    role: Role,
    nextStatus: IncidentStatus,
    options?: { resolutionSummary?: string }
  ) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (role === "EMPLOYEE") {
      throw new AppError(403, "Employees cannot change status");
    }
    if (role === "ADMIN") {
      throw new AppError(403, "Only technicians can change incident status");
    }
    if (role === "TECHNICIAN") {
      if (incident.technicianId !== actorId) {
        throw new AppError(403, "Not assigned to this incident");
      }
    }
    if (!canTransition(incident.status, nextStatus)) {
      throw new AppError(400, `Invalid status transition ${incident.status} -> ${nextStatus}`);
    }

    const summary = options?.resolutionSummary?.trim();
    if (nextStatus === "CLOSED") {
      if (!summary || summary.length < 10) {
        throw new AppError(400, "Resolution summary is required when closing an incident (min 10 characters)");
      }
    }

    const prev = incident.status;
    const data: {
      status: IncidentStatus;
      resolvedAt?: Date | null;
      resolutionSummary?: string;
    } = { status: nextStatus };
    if (nextStatus === "RESOLVED") {
      data.resolvedAt = new Date();
      if (summary) data.resolutionSummary = summary;
    }
    if (nextStatus === "CLOSED") {
      data.resolutionSummary = summary!;
      if (!incident.resolvedAt) {
        data.resolvedAt = new Date();
      }
    }
    if (nextStatus === "IN_PROGRESS" && incident.status === "RESOLVED") {
      data.resolvedAt = null;
    }
    await this.incidents.update(incidentId, data);
    await this.audit.logIncidentAction(incidentId, actorId, "STATUS_CHANGE", prev, nextStatus);

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    await this.notifications.onStatusChanged(full, actorId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, actorId);

    return full;
  }

  async assignTechnician(incidentId: number, adminId: string, technicianId: string) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    const prevTech = incident.technicianId;
    const prevStatus = incident.status;

    const updateData: {
      technician: { connect: { id: string } };
      status?: typeof incident.status;
    } = {
      technician: { connect: { id: technicianId } },
    };
    if (incident.status === "NEW" && canTransition("NEW", "IN_PROGRESS")) {
      updateData.status = "IN_PROGRESS";
    }

    await this.incidents.update(incidentId, updateData);
    await this.audit.logIncidentAction(incidentId, adminId, "ASSIGNMENT", prevTech ?? "none", technicianId);
    if (updateData.status && updateData.status !== prevStatus) {
      await this.audit.logIncidentAction(
        incidentId,
        adminId,
        "STATUS_CHANGE",
        prevStatus,
        updateData.status
      );
    }

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    await this.notifications.onIncidentAssigned(full, technicianId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, adminId);

    return full;
  }

  assertIncidentAccess(
    incident: { creatorId: string; technicianId: string | null },
    userId: string,
    role: Role
  ): void {
    if (role === "ADMIN") return;
    if (role === "EMPLOYEE" && incident.creatorId === userId) return;
    if (role === "TECHNICIAN" && technicianCanAccessIncident(incident, userId)) return;
    throw new AppError(403, "Forbidden");
  }
}

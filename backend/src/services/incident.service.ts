import type { IncidentStatus, Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import {
  IncidentRepository,
  type IncidentListFilters,
  type IncidentListPageParams,
} from "../repositories/incident.repository.js";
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

  /**
   * Citizen (DB role: EMPLOYEE) submits a new report.
   * Status starts as NEW (= Pending). No technician and no agency assigned —
   * the approver (DB role: ADMIN = "موظف") picks the agency at approval time.
   */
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

    const full = await this.incidents.findById(incident.id);
    if (!full) {
      throw new AppError(500, "Failed to load created incident");
    }

    // Notify the approver pool (ADMIN role = "موظف")
    await this.notifications.onIncidentCreated(full);
    await broadcastIncidentUpdate(this.realtime, this.users, full, employeeId);

    return this.getDetailForUser(incident.id, employeeId, "EMPLOYEE");
  }

  /**
   * Approver (DB role: ADMIN = "موظف") reviews a PENDING report, picks the
   * appropriate agency, and forwards it. The agency's defaultTechnicianId is
   * set as the assignee and status flips to IN_PROGRESS.
   */
  async approveAndForward(
    incidentId: number,
    approverId: string,
    options: { serviceDepartmentId: number }
  ) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (incident.status !== "NEW") {
      throw new AppError(400, "Only pending reports can be approved");
    }

    const targetDeptId = options.serviceDepartmentId;
    if (!targetDeptId) {
      throw new AppError(400, "Target agency is required");
    }
    const dept = await this.departments.findById(targetDeptId);
    if (!dept || !dept.isActive) {
      throw new AppError(400, "Invalid agency");
    }
    if (!dept.defaultTechnicianId) {
      throw new AppError(400, "Agency has no account configured");
    }

    const prevDeptId = incident.serviceDepartmentId;
    const technicianId = dept.defaultTechnicianId;

    await this.incidents.update(incidentId, {
      status: "IN_PROGRESS",
      technician: { connect: { id: technicianId } },
      serviceDepartment: { connect: { id: dept.id } },
    });

    await this.audit.logIncidentAction(
      incidentId,
      approverId,
      "APPROVED_AND_FORWARDED",
      prevDeptId ? String(prevDeptId) : "none",
      `${dept.code} → ${technicianId}`
    );
    await this.audit.logIncidentAction(
      incidentId,
      approverId,
      "STATUS_CHANGE",
      "NEW",
      "IN_PROGRESS"
    );

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    await this.notifications.onIncidentApproved(full, technicianId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, approverId);

    return full;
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

  async listPageForUser(userId: string, role: Role, params: IncidentListPageParams) {
    if (role === "ADMIN") {
      return this.incidents.listPageForAdmin(params);
    }
    if (role === "TECHNICIAN") {
      return this.incidents.listPageForTechnician(userId, params);
    }
    return this.incidents.listPageForEmployee(userId, params);
  }

  async listRecentForUser(userId: string, role: Role, limit = 8) {
    return this.incidents.listRecentForUser(userId, role, limit);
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
      throw new AppError(403, "Citizens cannot change incident status");
    }
    if (role === "ADMIN") {
      throw new AppError(
        403,
        "Approvers must use the approval endpoint; closure is the agency's responsibility"
      );
    }
    if (role === "TECHNICIAN") {
      if (incident.technicianId !== actorId) {
        throw new AppError(403, "This agency is not assigned to the report");
      }
    }
    if (!canTransition(incident.status, nextStatus)) {
      throw new AppError(400, `Invalid status transition ${incident.status} -> ${nextStatus}`);
    }

    const summary = options?.resolutionSummary?.trim();
    if (nextStatus === "CLOSED") {
      if (!summary || summary.length < 10) {
        throw new AppError(
          400,
          "Resolution summary is required when closing a report (min 10 characters)"
        );
      }
    }

    const prev = incident.status;
    const data: {
      status: IncidentStatus;
      resolvedAt?: Date | null;
      resolutionSummary?: string;
    } = { status: nextStatus };
    if (nextStatus === "RESOLVED" || nextStatus === "COMPLETED") {
      data.resolvedAt = new Date();
      if (summary) data.resolutionSummary = summary;
    }
    if (nextStatus === "CLOSED" || nextStatus === "CLOSED_WITHOUT_SOLUTION") {
      if (summary) {
        data.resolutionSummary = summary;
      }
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

    if (nextStatus === "CLOSED" || nextStatus === "CLOSED_WITHOUT_SOLUTION") {
      await this.notifications.onIncidentClosed(full, actorId, summary ?? "No resolution summary provided");
    } else {
      await this.notifications.onStatusChanged(full, actorId);
    }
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

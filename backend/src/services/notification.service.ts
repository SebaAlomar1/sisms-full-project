import type { Incident, NotificationType } from "@prisma/client";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

export type RealtimeNotificationPayload = {
  message: string;
  incidentId?: number;
  type: NotificationType;
  sound?: boolean;
};

export class NotificationService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly realtime: IRealTimeEmitter,
    private readonly users: UserRepository
  ) {}

  private async sendToUsers(
    userIds: string[],
    message: string,
    type: NotificationType,
    incidentId?: number,
    options?: { sound?: boolean }
  ): Promise<void> {
    const unique = [...new Set(userIds)].filter(Boolean);
    if (unique.length === 0) return;
    await this.notifications.notifyUsers(unique, { message, incidentId, type });
    const payload: RealtimeNotificationPayload = {
      message,
      incidentId,
      type,
      sound: options?.sound !== false,
    };
    for (const uid of unique) {
      this.realtime.emitToUser(uid, "notification:new", payload);
    }
  }

  async onIncidentCreated(incident: Incident): Promise<void> {
    const adminIds = await this.users.listIdsByRole("ADMIN");
    const targets = new Set<string>(adminIds);
    if (incident.technicianId) {
      targets.add(incident.technicianId);
    }
    const targetList = [...targets];
    await this.sendToUsers(
      targetList,
      `New incident #${incident.id}: "${incident.title}"`,
      "INCIDENT_CREATED",
      incident.id,
      { sound: true }
    );
    const createdPayload = { incidentId: incident.id, title: incident.title };
    for (const uid of targetList) {
      this.realtime.emitToUser(uid, "incident:created", createdPayload);
    }
  }

  async onIncidentAssigned(incident: Incident, technicianId: string): Promise<void> {
    await this.sendToUsers(
      [technicianId],
      `Incident #${incident.id} "${incident.title}" was assigned to you.`,
      "ASSIGNED",
      incident.id
    );
  }

  async onStatusChanged(incident: Incident, actorId: string): Promise<void> {
    const targets = new Set<string>();
    if (incident.creatorId && incident.creatorId !== actorId) {
      targets.add(incident.creatorId);
    }
    if (incident.technicianId && incident.technicianId !== actorId) {
      targets.add(incident.technicianId);
    }
    const adminIds = await this.users.listIdsByRole("ADMIN");
    for (const id of adminIds) {
      if (id !== actorId) targets.add(id);
    }
    await this.sendToUsers(
      [...targets],
      `Incident #${incident.id} status is now ${incident.status}.`,
      "STATUS_CHANGED",
      incident.id
    );
  }

  async onNewComment(incident: Incident, authorId: string, preview: string): Promise<void> {
    const targets = new Set<string>();
    if (incident.creatorId !== authorId) targets.add(incident.creatorId);
    if (incident.technicianId && incident.technicianId !== authorId) {
      targets.add(incident.technicianId);
    }
    await this.sendToUsers(
      [...targets],
      `New comment on #${incident.id}: ${preview.slice(0, 120)}`,
      "NEW_COMMENT",
      incident.id
    );
  }

  async onSlaApproaching(incident: Incident, dueDate: Date, targets: string[]): Promise<void> {
    const due = dueDate.toLocaleString();
    await this.sendToUsers(
      targets,
      `SLA reminder: incident #${incident.id} is due by ${due}.`,
      "SLA_WARNING",
      incident.id,
      { sound: true }
    );
  }

  async onEscalation(incident: Incident, message: string, adminIds: string[]): Promise<void> {
    const targets = new Set<string>(adminIds);
    targets.add(incident.creatorId);
    if (incident.technicianId) {
      targets.add(incident.technicianId);
    }
    await this.sendToUsers([...targets], message, "ESCALATION", incident.id, { sound: true });
    this.realtime.emitToIncident(incident.id, "incident:updated", { slaEscalated: true });
  }
}

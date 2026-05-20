import type { Incident, NotificationType } from "@prisma/client";
import { NotificationRepository } from "../repositories/notification.repository.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

export class NotificationService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly realtime: IRealTimeEmitter
  ) {}

  private async sendToUsers(
    userIds: string[],
    message: string,
    type: NotificationType,
    incidentId?: number
  ): Promise<void> {
    const unique = [...new Set(userIds)].filter(Boolean);
    if (unique.length === 0) return;
    await this.notifications.notifyUsers(unique, { message, incidentId, type });
    for (const uid of unique) {
      this.realtime.emitToUser(uid, "notification:new", { message, incidentId, type });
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

  async onEscalation(incident: Incident, message: string, adminIds: string[]): Promise<void> {
    const targets = new Set<string>(adminIds);
    targets.add(incident.creatorId);
    if (incident.technicianId) {
      targets.add(incident.technicianId);
    }
    await this.sendToUsers([...targets], message, "ESCALATION", incident.id);
  }
}

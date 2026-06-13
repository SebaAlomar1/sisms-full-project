import { SlaRepository } from "../repositories/sla.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import { AuditService } from "../services/audit.service.js";
import { NotificationService } from "../services/notification.service.js";
import type { SlaPolicyService } from "../services/sla-policy.service.js";

/** Hours before due date to send SLA_WARNING (also capped by remaining time in runDeadlineWarnings). */
const DEFAULT_WARNING_LEAD_HOURS = 2;

const MAX_ESCALATION_LEVELS = 3;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class SlaEscalationProcessor {
  constructor(
    private readonly sla: SlaRepository,
    private readonly users: UserRepository,
    private readonly notifications: NotificationService,
    private readonly audit: AuditService,
    private readonly policy: SlaPolicyService
  ) {}

  async runOnce(now: Date = new Date()): Promise<void> {
    await this.runDeadlineWarnings(now);
    await this.runEscalations(now);
  }

  async runDeadlineWarnings(now: Date = new Date()): Promise<void> {
    const leadMs = DEFAULT_WARNING_LEAD_HOURS * 60 * 60 * 1000;
    const eligible = await this.sla.findEligibleForWarning({ now, leadMs });
    if (eligible.length === 0) return;

    const adminIds = await this.users.listIdsByRole("ADMIN");

    for (const row of eligible) {
      const incident = row.incident;
      const targets = new Set<string>(adminIds);
      targets.add(incident.creatorId);
      if (incident.technicianId) targets.add(incident.technicianId);

      await this.notifications.onSlaApproaching(incident, row.dueDate, [...targets]);
      await this.sla.markWarningSent(row.id, now);
    }
  }

  async runEscalations(now: Date = new Date()): Promise<void> {
    const eligible = await this.sla.findEligibleForEscalation({ now });
    if (eligible.length === 0) return;

    const adminIds = await this.users.listIdsByRole("ADMIN");
    const actorId = adminIds[0];

    for (const row of eligible) {
      const incident = row.incident;
      if (row.escalationLevel >= MAX_ESCALATION_LEVELS) continue;

      const waitDays = await this.policy.waitPeriodDays(incident.cityId);
      const cooldownCutoff = new Date(now.getTime() - waitDays * MS_PER_DAY);
      if (row.lastEscalatedAt && row.lastEscalatedAt >= cooldownCutoff) continue;

      const nextLevel = row.escalationLevel + 1;
      await this.sla.applyEscalationStep(row.id, nextLevel, now);
      if (actorId) {
        await this.audit.logIncidentAction(
          incident.id,
          actorId,
          "ESCALATION",
          String(row.escalationLevel),
          String(nextLevel)
        );
      }
      const message = `SLA breach: incident #${incident.id} exceeded due time (escalation level ${nextLevel}).`;
      await this.notifications.onEscalation(incident, message, adminIds);
    }
  }
}

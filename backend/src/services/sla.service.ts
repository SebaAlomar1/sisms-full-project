import type { IncidentPriority } from "@prisma/client";
import { SlaRepository } from "../repositories/sla.repository.js";
import type { SlaPolicyService } from "./sla-policy.service.js";

export class SlaService {
  constructor(
    private readonly sla: SlaRepository,
    private readonly policy: SlaPolicyService
  ) {}

  async computeDueDate(createdAt: Date, priority: IncidentPriority): Promise<Date> {
    const hours = await this.policy.hoursForPriority(priority);
    return new Date(createdAt.getTime() + hours * 60 * 60 * 1000);
  }

  async ensureSlaForIncident(incidentId: number, createdAt: Date, priority: IncidentPriority) {
    const dueDate = await this.computeDueDate(createdAt, priority);
    return this.sla.upsertForIncident(incidentId, dueDate);
  }
}

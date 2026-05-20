import type { IncidentPriority } from "@prisma/client";
import { SlaRepository } from "../repositories/sla.repository.js";

const HOURS: Record<IncidentPriority, number> = {
  HIGH: 24,
  MEDIUM: 72,
  LOW: 168,
};

export class SlaService {
  constructor(private readonly sla: SlaRepository) {}

  static computeDueDate(createdAt: Date, priority: IncidentPriority): Date {
    const ms = HOURS[priority] * 60 * 60 * 1000;
    return new Date(createdAt.getTime() + ms);
  }

  async ensureSlaForIncident(incidentId: number, createdAt: Date, priority: IncidentPriority) {
    const dueDate = SlaService.computeDueDate(createdAt, priority);
    return this.sla.upsertForIncident(incidentId, dueDate);
  }
}

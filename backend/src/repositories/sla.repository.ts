import { prisma } from "../lib/prisma.js";

export class SlaRepository {
  async upsertForIncident(incidentId: number, dueDate: Date) {
    return prisma.slaManagement.upsert({
      where: { incidentId },
      create: {
        incidentId,
        dueDate,
        escalationLevel: 0,
        isEscalated: false,
      },
      update: { dueDate },
    });
  }

  async findByIncidentId(incidentId: number) {
    return prisma.slaManagement.findUnique({ where: { incidentId } });
  }

  /**
   * Open incidents whose SLA due date is in the past, escalation ladder not exhausted,
   * and cooldown since last escalation has passed (or never escalated).
   */
  async findEligibleForEscalation(params: { now: Date; maxEscalationLevel: number; cooldownMs: number }) {
    const { now, maxEscalationLevel, cooldownMs } = params;
    const cooldownCutoff = new Date(now.getTime() - cooldownMs);
    return prisma.slaManagement.findMany({
      where: {
        dueDate: { lt: now },
        escalationLevel: { lt: maxEscalationLevel },
        incident: { status: { notIn: ["RESOLVED", "CLOSED"] } },
        OR: [{ lastEscalatedAt: null }, { lastEscalatedAt: { lt: cooldownCutoff } }],
      },
      include: { incident: true },
    });
  }

  async applyEscalationStep(id: number, nextLevel: number, at: Date) {
    return prisma.slaManagement.update({
      where: { id },
      data: {
        escalationLevel: nextLevel,
        lastEscalatedAt: at,
        isEscalated: true,
      },
    });
  }
}

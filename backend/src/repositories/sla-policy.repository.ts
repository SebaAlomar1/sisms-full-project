import type { IncidentPriority } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const SINGLETON_ID = 1;

export type SlaPolicyRecord = {
  id: number;
  hoursHigh: number;
  hoursMedium: number;
  hoursLow: number;
  maxEscalationLevels: number;
  cooldownHours: number;
  updatedAt: Date;
};

export class SlaPolicyRepository {
  async getOrCreate(): Promise<SlaPolicyRecord> {
    const existing = await prisma.slaPolicy.findUnique({ where: { id: SINGLETON_ID } });
    if (existing) return existing;
    return prisma.slaPolicy.create({
      data: {
        id: SINGLETON_ID,
        hoursHigh: 24,
        hoursMedium: 72,
        hoursLow: 168,
        maxEscalationLevels: 3,
        cooldownHours: 24,
      },
    });
  }

  async update(data: {
    hoursHigh: number;
    hoursMedium: number;
    hoursLow: number;
    maxEscalationLevels: number;
    cooldownHours: number;
  }): Promise<SlaPolicyRecord> {
    return prisma.slaPolicy.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...data },
      update: data,
    });
  }

  hoursForPriority(policy: SlaPolicyRecord, priority: IncidentPriority): number {
    switch (priority) {
      case "HIGH":
        return policy.hoursHigh;
      case "MEDIUM":
        return policy.hoursMedium;
      case "LOW":
        return policy.hoursLow;
      default:
        return policy.hoursMedium;
    }
  }
}

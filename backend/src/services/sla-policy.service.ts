import type { IncidentPriority } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { SlaPolicyRepository, type SlaPolicyRecord } from "../repositories/sla-policy.repository.js";

export type SlaPolicyDto = {
  hoursHigh: number;
  hoursMedium: number;
  hoursLow: number;
  maxEscalationLevels: number;
  cooldownHours: number;
  updatedAt: string;
};

export class SlaPolicyService {
  private cache: SlaPolicyRecord | null = null;
  private cacheAt = 0;
  private readonly cacheTtlMs = 30_000;

  constructor(private readonly repo: SlaPolicyRepository) {}

  async getPolicy(): Promise<SlaPolicyRecord> {
    const now = Date.now();
    if (this.cache && now - this.cacheAt < this.cacheTtlMs) {
      return this.cache;
    }
    const policy = await this.repo.getOrCreate();
    this.cache = policy;
    this.cacheAt = now;
    return policy;
  }

  invalidateCache(): void {
    this.cache = null;
    this.cacheAt = 0;
  }

  async getDto(): Promise<SlaPolicyDto> {
    const p = await this.getPolicy();
    return toDto(p);
  }

  async update(input: Omit<SlaPolicyDto, "updatedAt">): Promise<SlaPolicyDto> {
    if (input.hoursHigh < 1 || input.hoursMedium < 1 || input.hoursLow < 1) {
      throw new AppError(400, "Resolution hours must be at least 1");
    }
    if (input.maxEscalationLevels < 1 || input.maxEscalationLevels > 10) {
      throw new AppError(400, "maxEscalationLevels must be between 1 and 10");
    }
    if (input.cooldownHours < 1 || input.cooldownHours > 168) {
      throw new AppError(400, "cooldownHours must be between 1 and 168");
    }
    const updated = await this.repo.update(input);
    this.invalidateCache();
    return toDto(updated);
  }

  async hoursForPriority(priority: IncidentPriority): Promise<number> {
    const policy = await this.getPolicy();
    return this.repo.hoursForPriority(policy, priority);
  }

  async escalationConfig(): Promise<{ maxEscalationLevel: number; cooldownHours: number }> {
    const policy = await this.getPolicy();
    return {
      maxEscalationLevel: policy.maxEscalationLevels,
      cooldownHours: policy.cooldownHours,
    };
  }
}

function toDto(p: SlaPolicyRecord): SlaPolicyDto {
  return {
    hoursHigh: p.hoursHigh,
    hoursMedium: p.hoursMedium,
    hoursLow: p.hoursLow,
    maxEscalationLevels: p.maxEscalationLevels,
    cooldownHours: p.cooldownHours,
    updatedAt: p.updatedAt.toISOString(),
  };
}

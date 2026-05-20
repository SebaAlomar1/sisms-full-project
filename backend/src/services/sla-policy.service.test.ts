import { describe, expect, it } from "vitest";
import { SlaPolicyRepository } from "../repositories/sla-policy.repository.js";

describe("SlaPolicyRepository", () => {
  it("maps priority to hours from policy record", () => {
    const repo = new SlaPolicyRepository();
    const policy = {
      id: 1,
      hoursHigh: 24,
      hoursMedium: 72,
      hoursLow: 168,
      maxEscalationLevels: 3,
      cooldownHours: 24,
      updatedAt: new Date(),
    };
    expect(repo.hoursForPriority(policy, "HIGH")).toBe(24);
    expect(repo.hoursForPriority(policy, "MEDIUM")).toBe(72);
    expect(repo.hoursForPriority(policy, "LOW")).toBe(168);
  });
});

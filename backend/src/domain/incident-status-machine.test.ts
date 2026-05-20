import { describe, expect, it } from "vitest";
import { canTransition } from "./incident-status-machine.js";

describe("incident status machine", () => {
  it("allows NEW → IN_PROGRESS", () => {
    expect(canTransition("NEW", "IN_PROGRESS")).toBe(true);
  });

  it("rejects CLOSED → any", () => {
    expect(canTransition("CLOSED", "IN_PROGRESS")).toBe(false);
    expect(canTransition("CLOSED", "NEW")).toBe(false);
  });

  it("allows RESOLVED → CLOSED", () => {
    expect(canTransition("RESOLVED", "CLOSED")).toBe(true);
  });

  it("rejects invalid jump NEW → RESOLVED", () => {
    expect(canTransition("NEW", "RESOLVED")).toBe(false);
  });
});

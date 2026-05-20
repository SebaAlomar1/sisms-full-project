import { describe, expect, it } from "vitest";
import { EnhancedRuleBasedAiProvider } from "./EnhancedRuleBasedAiProvider.js";

describe("EnhancedRuleBasedAiProvider", () => {
  it("suggests HIGH priority when urgent language is present", async () => {
    const p = new EnhancedRuleBasedAiProvider();
    const r = await p.classify(
      { title: "VPN urgent", description: "cannot connect — production outage" },
      {
        categories: [
          { id: 1, name: "Hardware" },
          { id: 2, name: "Network" },
        ],
        duplicateCandidateId: null,
        suggestedKbId: null,
      }
    );
    expect(r.suggestedPriority).toBe("HIGH");
    expect(r.predictedCategoryId).toBe(2);
  });
});

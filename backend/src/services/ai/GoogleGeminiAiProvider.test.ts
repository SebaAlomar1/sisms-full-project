import { describe, expect, it } from "vitest";
import {
  normalizePriority,
  parseGeminiJsonText,
  resolveCategoryId,
} from "./GoogleGeminiAiProvider.js";

const categories = [
  { id: 1, name: "Hardware" },
  { id: 2, name: "Network" },
  { id: 3, name: "Software" },
];

describe("GoogleGeminiAiProvider helpers", () => {
  it("resolves exact category name", () => {
    expect(resolveCategoryId("Network", categories).id).toBe(2);
  });

  it("parses JSON priority and category", () => {
    const r = parseGeminiJsonText(
      JSON.stringify({
        categoryName: "Network",
        priority: "HIGH",
        confidence: 0.88,
        focusAreas: ["VPN connectivity"],
      }),
      categories
    );
    expect(r.predictedCategoryId).toBe(2);
    expect(r.suggestedPriority).toBe("HIGH");
    expect(r.confidenceScore).toBeCloseTo(0.88);
  });

  it("defaults invalid priority to MEDIUM", () => {
    expect(normalizePriority("urgent")).toBe("MEDIUM");
  });
});

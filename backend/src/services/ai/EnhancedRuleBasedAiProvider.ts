import type { IncidentPriority } from "@prisma/client";
import type { AiClassificationInput, AiClassificationResult, AiContext, IAiProvider } from "./IAiProvider.js";

/**
 * Rule-based classifier with expanded keyword → category and priority heuristics.
 * Safe for production without external API keys (Phase 7 “enhanced” mode).
 */
export class EnhancedRuleBasedAiProvider implements IAiProvider {
  async classify(input: AiClassificationInput, context: AiContext): Promise<AiClassificationResult> {
    const text = `${input.title} ${input.description}`.toLowerCase();

    let predicted = context.categories[0]?.id ?? 1;
    let confidence = 0.58;
    for (const c of context.categories) {
      const n = c.name.toLowerCase();
      if (text.includes(n)) {
        predicted = c.id;
        confidence = 0.88;
        break;
      }
    }

    const networkHints = ["vpn", "wifi", "wi-fi", "network", "lan", "dns", "proxy", "latency", "packet"];
    const hardwareHints = ["laptop", "monitor", "keyboard", "mouse", "printer", "dock", "usb", "battery", "screen"];
    const softwareHints = ["outlook", "excel", "teams", "windows", "update", "install", "license", "crash", "app"];

    for (const c of context.categories) {
      const n = c.name.toLowerCase();
      if (n.includes("network") && networkHints.some((h) => text.includes(h))) {
        predicted = c.id;
        confidence = 0.9;
        break;
      }
      if (n.includes("hardware") && hardwareHints.some((h) => text.includes(h))) {
        predicted = c.id;
        confidence = 0.87;
        break;
      }
      if (n.includes("software") && softwareHints.some((h) => text.includes(h))) {
        predicted = c.id;
        confidence = 0.87;
        break;
      }
    }

    let suggestedPriority: IncidentPriority = "MEDIUM";
    const highHints = ["urgent", "critical", "down", "outage", "cannot work", "production", "ceo", "security incident"];
    const lowHints = ["minor", "low priority", "cosmetic", "when you have time", "nice to have"];
    if (highHints.some((h) => text.includes(h))) {
      suggestedPriority = "HIGH";
    } else if (lowHints.some((h) => text.includes(h))) {
      suggestedPriority = "LOW";
    }

    return {
      predictedCategoryId: predicted,
      confidenceScore: confidence,
      isDuplicateOf: context.duplicateCandidateId,
      suggestedKbId: context.suggestedKbId,
      suggestedPriority,
    };
  }
}

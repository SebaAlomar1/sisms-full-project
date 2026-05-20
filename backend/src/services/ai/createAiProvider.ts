import type { Env } from "../../config/env.js";
import type { IAiProvider } from "./IAiProvider.js";
import { StubAiProvider } from "./StubAiProvider.js";
import { EnhancedRuleBasedAiProvider } from "./EnhancedRuleBasedAiProvider.js";

export function createAiProvider(env: Env): IAiProvider {
  if (env.AI_PROVIDER === "enhanced") {
    return new EnhancedRuleBasedAiProvider();
  }
  return new StubAiProvider();
}

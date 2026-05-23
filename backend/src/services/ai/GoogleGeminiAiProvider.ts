import type { IncidentPriority } from "@prisma/client";
import type {
  AiClassificationInput,
  AiClassificationResult,
  AiContext,
  IAiProvider,
} from "./IAiProvider.js";

const PRIORITIES: IncidentPriority[] = ["LOW", "MEDIUM", "HIGH"];

export type GeminiRawResponse = {
  categoryName?: string;
  priority?: string;
  confidence?: number;
  focusAreas?: string[];
};

export function resolveCategoryId(
  categoryName: string | undefined,
  categories: { id: number; name: string }[]
): { id: number; confidence: number } {
  if (!categoryName?.trim()) {
    return { id: categories[0]?.id ?? 1, confidence: 0.5 };
  }
  const normalized = categoryName.trim().toLowerCase();
  const exact = categories.find((c) => c.name.toLowerCase() === normalized);
  if (exact) return { id: exact.id, confidence: 0.92 };
  const partial = categories.find(
    (c) => normalized.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(normalized)
  );
  if (partial) return { id: partial.id, confidence: 0.78 };
  return { id: categories[0]?.id ?? 1, confidence: 0.55 };
}

export function normalizePriority(value: string | undefined): IncidentPriority {
  const upper = (value ?? "").trim().toUpperCase();
  if (PRIORITIES.includes(upper as IncidentPriority)) {
    return upper as IncidentPriority;
  }
  return "MEDIUM";
}

export function parseGeminiJsonText(
  text: string,
  categories: { id: number; name: string }[]
): Omit<AiClassificationResult, "isDuplicateOf" | "suggestedKbId"> {
  const trimmed = text.trim();
  const jsonBlock = trimmed.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(jsonBlock ? jsonBlock[0] : trimmed) as GeminiRawResponse;
  const { id, confidence: catConf } = resolveCategoryId(parsed.categoryName, categories);
  const modelConf =
    typeof parsed.confidence === "number" && parsed.confidence >= 0 && parsed.confidence <= 1
      ? parsed.confidence
      : catConf;
  return {
    predictedCategoryId: id,
    confidenceScore: Math.min(1, Math.max(0.35, modelConf)),
    suggestedPriority: normalizePriority(parsed.priority),
  };
}

function buildPrompt(input: AiClassificationInput, context: AiContext): string {
  const categoryList = context.categories.map((c) => `- ${c.name} (id ${c.id})`).join("\n");
  const duplicateNote = context.duplicateCandidateId
    ? `Possible duplicate of open incident #${context.duplicateCandidateId}.`
    : "No duplicate candidate detected.";

  return `You are an IT service desk triage assistant. Classify this incident for category and priority.

Available categories (use exact categoryName from list):
${categoryList}

${duplicateNote}

Incident title: ${input.title}
Incident description: ${input.description}

Prioritize based on:
- Urgency keywords (urgent, critical, outage, production down, security)
- Business impact and whether work is blocked
- What needs to be checked or fixed (infer from description)

Return ONLY valid JSON with this shape (no markdown):
{
  "categoryName": "<one category name from the list>",
  "priority": "LOW" | "MEDIUM" | "HIGH",
  "confidence": <number 0 to 1>,
  "focusAreas": ["short phrase about what to check"]
}`;
}

export class GoogleGeminiAiProvider implements IAiProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly fallback: IAiProvider
  ) {}

  async classify(input: AiClassificationInput, context: AiContext): Promise<AiClassificationResult> {
    try {
      return await this.classifyWithGemini(input, context);
    } catch (err) {
      console.warn("[GoogleGeminiAiProvider] Falling back to rules:", err instanceof Error ? err.message : err);
      return this.fallback.classify(input, context);
    }
  }

  private async classifyWithGemini(
    input: AiClassificationInput,
    context: AiContext
  ): Promise<AiClassificationResult> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: buildPrompt(input, context) }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Gemini API ${res.status}: ${body.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Gemini returned empty response");
    }

    const parsed = parseGeminiJsonText(text, context.categories);
    return {
      ...parsed,
      isDuplicateOf: context.duplicateCandidateId,
      suggestedKbId: context.suggestedKbId,
    };
  }
}

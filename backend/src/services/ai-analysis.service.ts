import { Prisma } from "@prisma/client";
import { AiAnalysisRepository } from "../repositories/ai-analysis.repository.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import { IncidentRepository } from "../repositories/incident.repository.js";
import { KnowledgeBaseRepository } from "../repositories/knowledge-base.repository.js";
import type { AiClassificationResult } from "./ai/IAiProvider.js";
import type { IAiProvider } from "./ai/IAiProvider.js";

export type ClassifiedIncident = AiClassificationResult & {
  suggestedKbId: number | null;
};

export class AiAnalysisService {
  constructor(
    private readonly aiRepo: AiAnalysisRepository,
    private readonly categories: CategoryRepository,
    private readonly incidents: IncidentRepository,
    private readonly knowledge: KnowledgeBaseRepository,
    private readonly provider: IAiProvider
  ) {}

  async classifyForNewIncident(title: string, description: string): Promise<ClassifiedIncident> {
    const categories = await this.categories.listAll();
    const duplicate = await this.incidents.findSimilarOpenByTitle(title);
    const ai = await this.provider.classify(
      { title, description },
      {
        categories: categories.map((c) => ({ id: c.id, name: c.name })),
        duplicateCandidateId: duplicate?.id ?? null,
        suggestedKbId: null,
      }
    );
    const kb = await this.knowledge.firstPublishedByCategory(ai.predictedCategoryId);
    return {
      ...ai,
      suggestedKbId: kb?.id ?? null,
    };
  }

  async persistForIncident(incidentId: number, ai: ClassifiedIncident) {
    return this.aiRepo.create({
      incident: { connect: { id: incidentId } },
      predictedCategory: { connect: { id: ai.predictedCategoryId } },
      confidenceScore: new Prisma.Decimal(ai.confidenceScore.toFixed(4)),
      duplicateOfOriginal: ai.isDuplicateOf ? { connect: { id: ai.isDuplicateOf } } : undefined,
      suggestedKb: ai.suggestedKbId ? { connect: { id: ai.suggestedKbId } } : undefined,
    });
  }
}

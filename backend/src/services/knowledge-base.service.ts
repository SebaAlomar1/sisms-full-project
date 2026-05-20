import type { Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import { KnowledgeBaseRepository } from "../repositories/knowledge-base.repository.js";

export class KnowledgeBaseService {
  constructor(
    private readonly kb: KnowledgeBaseRepository,
    private readonly categories: CategoryRepository
  ) {}

  searchPublished(query: string) {
    return this.kb.searchPublished(query);
  }

  async listCategories() {
    const rows = await this.categories.listAll();
    return rows.map((c) => ({ id: c.id, name: c.name }));
  }

  async listUnpublishedDrafts(role: Role) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only administrators can list drafts");
    }
    return this.kb.listUnpublished();
  }

  async createDraft(
    authorId: string,
    role: Role,
    input: { title: string; content: string; categoryId: number; attachmentsUrl?: string | null }
  ) {
    if (role !== "TECHNICIAN" && role !== "ADMIN") {
      throw new AppError(403, "Only technicians can draft articles");
    }
    return this.kb.create({
      title: input.title,
      content: input.content,
      attachmentsUrl: input.attachmentsUrl ?? null,
      isPublished: false,
      category: { connect: { id: input.categoryId } },
      author: { connect: { id: authorId } },
    });
  }

  async publish(articleId: number, adminId: string, role: Role) {
    if (role !== "ADMIN") {
      throw new AppError(403, "Only admins can publish");
    }
    const article = await this.kb.findById(articleId);
    if (!article) throw new AppError(404, "Article not found");
    const updated = await this.kb.update(articleId, { isPublished: true });
    return updated;
  }
}

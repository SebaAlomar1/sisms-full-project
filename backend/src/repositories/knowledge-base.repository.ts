import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class KnowledgeBaseRepository {
  async create(data: Prisma.KnowledgeBaseCreateInput) {
    return prisma.knowledgeBase.create({ data });
  }

  async findById(id: number) {
    return prisma.knowledgeBase.findUnique({
      where: { id },
      include: { author: { select: { id: true, fullName: true } }, category: true },
    });
  }

  async searchPublished(query: string) {
    return prisma.knowledgeBase.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { content: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { category: true, author: { select: { id: true, fullName: true } } },
    });
  }

  async firstPublishedByCategory(categoryId: number) {
    return prisma.knowledgeBase.findFirst({
      where: { isPublished: true, categoryId },
      orderBy: { id: "asc" },
    });
  }

  async update(id: number, data: Prisma.KnowledgeBaseUpdateInput) {
    return prisma.knowledgeBase.update({ where: { id }, data });
  }

  async listUnpublished() {
    return prisma.knowledgeBase.findMany({
      where: { isPublished: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        category: true,
        author: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async deleteById(id: number) {
    await prisma.aiAnalysis.updateMany({
      where: { suggestedKbId: id },
      data: { suggestedKbId: null },
    });
    return prisma.knowledgeBase.delete({ where: { id } });
  }
}

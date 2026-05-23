/**
 * Inserts the 10 standard KB articles without wiping the database.
 * Run: npx tsx scripts/seed-kb-articles.ts
 */
import { PrismaClient } from "@prisma/client";
import { formatKbArticleContent, KB_ARTICLES_SEED } from "../prisma/kb-articles-data.js";

const prisma = new PrismaClient();

async function main() {
  const author =
    (await prisma.user.findFirst({ where: { role: "TECHNICIAN" }, orderBy: { createdAt: "asc" } })) ??
    (await prisma.user.findFirst({ where: { role: "ADMIN" } }));

  if (!author) {
    throw new Error("No technician or admin user found. Run prisma seed first.");
  }

  let created = 0;
  let skipped = 0;

  for (const article of KB_ARTICLES_SEED) {
    const existing = await prisma.knowledgeBase.findFirst({
      where: { title: article.title },
    });
    if (existing) {
      skipped += 1;
      continue;
    }

    let category = await prisma.category.findFirst({
      where: { name: article.categoryName },
    });
    if (!category) {
      category = await prisma.category.create({
        data: { name: article.categoryName, description: article.categoryDescription },
      });
    }

    await prisma.knowledgeBase.create({
      data: {
        title: article.title,
        content: formatKbArticleContent(article.problem, article.steps),
        categoryId: category.id,
        authorId: author.id,
        isPublished: true,
      },
    });
    created += 1;
  }

  console.log(`KB articles: ${created} created, ${skipped} already existed (author: ${author.email})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

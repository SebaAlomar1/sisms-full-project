import { prisma } from "../lib/prisma.js";
import { CITIES_SEED } from "../domain/cities.js";

/** Remove demo / test cities created during development or integration tests. */
export async function cleanupTestCities(): Promise<void> {
  await prisma.city.updateMany({
    where: {
      OR: [
        { code: { startsWith: "TEST_" } },
        { nameAr: "مدينة تجريبية" },
        { nameEn: { startsWith: "Test City", mode: "insensitive" } },
      ],
    },
    data: { isActive: false },
  });
}

/** Idempotent upsert of governorates / cities. */
export async function ensureCities(): Promise<Map<string, number>> {
  await cleanupTestCities();

  const byCode = new Map<string, number>();
  for (const city of CITIES_SEED) {
    const row = await prisma.city.upsert({
      where: { code: city.code },
      create: {
        code: city.code,
        nameAr: city.nameAr,
        nameEn: city.nameEn,
        sortOrder: city.sortOrder,
        isActive: true,
      },
      update: {
        nameAr: city.nameAr,
        nameEn: city.nameEn,
        sortOrder: city.sortOrder,
        isActive: true,
      },
    });
    byCode.set(city.code, row.id);
  }
  return byCode;
}

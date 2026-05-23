import { disconnectPrisma } from "../src/lib/prisma.js";
import { ensureOrgDepartments } from "../src/test/ensureOrgDepartments.js";
import { ORG_DEPARTMENTS_SEED } from "../src/domain/org-departments.js";

async function main() {
  await ensureOrgDepartments();
  console.log("Organizational departments and technicians ready.");
  console.log("Password for all accounts: Password123!");
  console.log("");
  console.log("Department technicians:");
  for (const d of ORG_DEPARTMENTS_SEED) {
    console.log(`  - ${d.nameAr}`);
    console.log(`    Email: ${d.technician.email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });

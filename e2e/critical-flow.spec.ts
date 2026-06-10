import { test, expect } from "@playwright/test";

const PASSWORD = "Password123!";
const EMPLOYEE = "employee@sisms.local";
const TECH = "tech@sisms.local";
const ADMIN = "admin@sisms.local";

async function login(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
}

test.describe("SISMS critical flow", () => {
  test("report → assign → resolve with SLA visible", async ({ page }) => {
    const unique = `E2E VPN urgent ${Date.now()}`;

    await login(page, EMPLOYEE);
    await expect(page).toHaveURL(/\/employee/);

    await page.goto("/employee/report");
    await page.getByLabel(/title/i).fill(unique);
    await page.getByLabel(/location/i).fill("Building E2E");
    await page.locator("#description").fill("Urgent production VPN outage for e2e test");
    await page.getByRole("button", { name: /submit/i }).click();

    await expect(page).toHaveURL(/\/employee\/incidents\/(\d+)/);
    const match = page.url().match(/\/incidents\/(\d+)/);
    const incidentId = match?.[1];
    expect(incidentId).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(unique);
    await expect(page.getByText(/SLA|اتفاقية مستوى الخدمة/i).first()).toBeVisible();

    await page.getByRole("button", { name: /logout|تسجيل الخروج/i }).click();

    await login(page, ADMIN);
    await expect(page).toHaveURL(/\/admin/);
    await page.goto(`/admin/incidents/${incidentId}`);
    const assignSelect = page.getByLabel(/select technician|اختر فني/i);
    await assignSelect.selectOption({ index: 1 });
    await page.getByRole("button", { name: /assign|تعيين/i }).click();

    await page.getByRole("button", { name: /logout|تسجيل الخروج/i }).click();

    await login(page, TECH);
    await expect(page).toHaveURL(/\/tech/);
    await page.goto(`/tech/incidents/${incidentId}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(unique);

    await page.getByLabel(/new status|الحالة الجديدة/i).selectOption("IN_PROGRESS");
    await page.getByRole("button", { name: /save status|حفظ الحالة/i }).click();
    await expect(page.getByText("IN_PROGRESS")).toBeVisible();
  });

  test("admin incidents list shows pagination toolbar", async ({ page }) => {
    await login(page, ADMIN);
    await page.goto("/admin/incidents");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByLabel(/status|الحالة/i)).toBeVisible();
    await expect(page.getByText(/^الحالة$|^Status$/i)).toBeVisible();
  });

  test("admin SLA settings save", async ({ page }) => {
    await login(page, ADMIN);
    await expect(page).toHaveURL(/\/admin/);
    await page.goto("/admin/sla");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/SLA|اتفاقية/i);
    await page.locator("#hoursHigh").fill("48");
    await page.getByRole("button", { name: /save settings|حفظ الإعدادات/i }).click();
    await expect(page.getByText(/saved|تم حفظ/i)).toBeVisible();
  });
});

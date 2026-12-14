import { expect, test } from "@playwright/test";

test("service inspection expands with pointer and keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const explorer = page.getByRole("region", { name: "Explore our services" });
  await expect(explorer.getByRole("heading", { name: "AI & AI agents" })).toBeVisible();
  const saas = explorer.locator("details").filter({ hasText: "SaaS products & dashboards" });
  await expect(saas).not.toHaveAttribute("open", "");
  await saas.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(saas).toHaveAttribute("open", "");
  await expect(saas.locator(".directory-detail")).toBeVisible();
});

test("reduced-motion users get the complete services and process content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const explorer = page.getByRole("region", { name: "Explore our services" });
  await expect(explorer.locator(".capability-feature")).toBeVisible();
  await expect(explorer.locator(".service-directory-list details")).toHaveCount(5);
  await expect(page.locator(".process-track")).toHaveCSS("position", "relative");
  await expect(page.locator(".process-track article")).toHaveCount(3);
});

test("desktop process steps stay pinned while their progress line follows the section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  await expect(page.locator(".process-scroll")).toHaveCSS("height", "1530px");
  await expect(page.locator(".process-track")).toHaveCSS("position", "sticky");
  await expect(page.locator(".process-track article")).toHaveCount(3);
});

test("service and process copy remains available without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  try {
    await page.goto("/");
    const explorer = page.getByRole("region", { name: "Explore our services" });
    await expect(explorer.locator(".capability-feature")).toContainText("AI & AI agents");
    await expect(explorer.locator(".service-directory-list details")).toHaveCount(5);
    await expect(page.locator(".process-track article")).toHaveCount(3);
  } finally {
    await page.close();
  }
});

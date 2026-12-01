import { expect, test } from "@playwright/test";

for (const width of [390, 360, 320, 768]) {
  test(`homepage stays within the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test("mobile navigation opens and exposes its links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Products/ })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Start a project/ })).toBeVisible();
});

test("mobile services use the readable stacked list", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".service-mobile-list")).toBeVisible();
  await expect(page.locator(".service-mobile-list article")).toHaveCount(6);
  await expect(page.locator(".service-stage")).toBeHidden();
});

test("tablet hero and work grid use single-column layouts", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  const columns = await page.locator(".hero-grid").evaluate(el => getComputedStyle(el).gridTemplateColumns);
  expect(columns.trim().split(/\\s+/)).toHaveLength(1);
  const workColumns = await page.locator(".work-grid-all").evaluate(el => getComputedStyle(el).gridTemplateColumns);
  expect(workColumns.trim().split(/\\s+/)).toHaveLength(2);
});

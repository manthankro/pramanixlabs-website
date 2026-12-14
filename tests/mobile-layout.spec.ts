import { expect, test } from "@playwright/test";

for (const width of [390, 360, 320, 768]) {
  test(`homepage stays within the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
    const dimensions = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll("body *")]
        .map(el => ({ tag: el.tagName.toLowerCase(), className: typeof el.className === "string" ? el.className : "", id: el.id, left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right), width: Math.round(el.getBoundingClientRect().width), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }))
        .filter(el => el.right > viewport + 1 || el.left < -1 || el.scrollWidth > el.clientWidth + 1)
        .sort((a, b) => b.right - a.right)
        .slice(0, 12);
      return { viewport, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, offenders };
    });
    expect(dimensions.document, JSON.stringify(dimensions.offenders)).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.body, JSON.stringify(dimensions.offenders)).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test("mobile navigation opens and exposes its links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Systems/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /Start a project/ })).toBeVisible();
});

test("mobile services use the readable stacked capability layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const explorer = page.getByRole("region", { name: "Explore our services" });
  await expect(explorer.locator(".capability-feature")).toBeVisible();
  await expect(explorer.locator(".service-directory-list details")).toHaveCount(5);
});

test("tablet hero and work grid use single-column layouts", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  const columns = await page.locator(".hero-grid").evaluate(el => getComputedStyle(el).gridTemplateColumns);
  expect(columns.trim().split(/\s+/)).toHaveLength(2);
  const workColumns = await page.locator(".work-showcase-grid").evaluate(el => getComputedStyle(el).gridTemplateColumns);
  expect(workColumns.trim().split(/\s+/)).toHaveLength(2);
});

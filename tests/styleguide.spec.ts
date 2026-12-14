import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("styleguide exposes the UI kit and stays out of search indexing", async ({ page }) => {
  await page.goto("/styleguide");
  await expect(page.getByRole("heading", { level: 1, name: /The system behind the surface/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fields with clear states." })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("styleguide controls have accessible states", async ({ page }) => {
  await page.goto("/styleguide");
  const chip = page.getByRole("checkbox", { name: "AI systems" });
  await expect(chip).not.toBeChecked();
  // The checkbox is visually clipped by design; activate its visible label as a user would.
  await page.locator("label.kit-chip").filter({ hasText: "AI systems" }).click();
  await expect(chip).toBeChecked();
  await expect(page.locator("#styleguide-name")).toBeVisible();
  await expect(page.locator("#styleguide-project")).toBeVisible();
});

test("styleguide has no serious accessibility violations", async ({ page }) => {
  await page.goto("/styleguide");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

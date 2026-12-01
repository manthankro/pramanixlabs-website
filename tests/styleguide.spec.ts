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
  const chip = page.getByRole("button", { name: /AI systems/ });
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Your name")).toBeVisible();
  await expect(page.getByLabel("Project type")).toBeVisible();
});

test("styleguide has no serious accessibility violations", async ({ page }) => {
  await page.goto("/styleguide");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);
});

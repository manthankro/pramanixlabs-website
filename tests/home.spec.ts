import { test, expect } from "@playwright/test";

test("homepage renders its current systems, proof, capability and enquiry sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Intelligence, made provable/i })).toBeVisible();
  for (const id of ["manifesto", "products", "agents", "services", "work", "process", "contact"]) {
    await expect(page.locator("#" + id)).toBeAttached();
  }
  await expect(page.getByText(/We don't ship demos\. We ship systems/)).toBeVisible();
  await expect(page.getByRole("region", { name: "PROJECT SCOPE / EVIDENCE BOUNDARIES" })).toBeVisible();
});

test("project enquiry opens in a dialog without losing the homepage", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: /Start project/i }).click();
  const dialog = page.getByRole("dialog", { name: "Start with the problem." });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Your name")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("mobile menu opens and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const panel = page.locator("#mobile-navigation");
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect(panel).toBeVisible();
  await expect.poll(() => panel.evaluate(el => el.matches(":popover-open"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect.poll(() => panel.evaluate(el => el.matches(":popover-open"))).toBe(false);
});

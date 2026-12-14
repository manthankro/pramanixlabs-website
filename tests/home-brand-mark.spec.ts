import { expect, test } from "@playwright/test";

test("boot intro hands off to the animated homepage mark and it replays after scrolling back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => window.sessionStorage.clear());
  await page.goto("/");

  const stage = page.locator(".hero-mark-stage");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await expect(stage).toHaveClass(/is-animating/, { timeout: 5000 });
  await expect(stage.locator(".brand-mark-left")).toHaveCSS("animation-name", "home-mark-left-cycle");
  await expect(stage.locator(".brand-mark-right")).toHaveCSS("animation-name", "home-mark-right-cycle");
  await expect(stage.locator(".wordmark-particle").first()).toHaveCSS("animation-name", "home-wordmark-particle");

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(stage).not.toHaveClass(/is-animating/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(stage).toHaveClass(/is-animating/);
});

test("reduced motion keeps the homepage mark still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stage = page.locator(".hero-mark-stage");
  await expect(page.locator(".boot-sequence")).toHaveCount(0);
  await expect(stage.locator(".brand-mark-left")).toHaveCSS("animation-name", "none");
  await expect(stage.locator(".wordmark-letter").first()).toHaveCSS("animation-name", "none");
});

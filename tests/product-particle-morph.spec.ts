import { expect, test } from "@playwright/test";

test("product sequence keeps current project records and never substitutes the old playbook names", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const story = page.getByTestId("product-morph");
  await expect(story).toBeVisible();
  await expect(story.locator("h3")).toHaveCount(3);
  await expect(story.locator("h3").nth(0)).toHaveText("Restovra");
  await expect(story.locator("h3").nth(1)).toHaveText("KavachScan");
  await expect(story.locator("h3").nth(2)).toHaveText("Pramanix AI");
  await expect(story).not.toContainText(/Sentinel|Trace|Blackbox/);

  const mode = await story.getAttribute("data-mode");
  if (mode === "pinned") {
    const html = page.locator("html");
    const tier = await html.getAttribute("data-webgl-tier");
    await expect(story.locator(".product-story-stage")).toHaveAttribute("data-particle-budget", tier === "high" ? "20000" : "8000");
    const storyScrollRange = await story.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return { top: bounds.top + window.scrollY, range: bounds.height - window.innerHeight };
    });
    expect(storyScrollRange.range).toBeGreaterThan(0);
    await page.evaluate((scrollY) => window.scrollTo({ top: scrollY, behavior: "instant" }), storyScrollRange.top + storyScrollRange.range * 0.72);
    await expect(story).toHaveAttribute("data-active-index", "2");
    await page.evaluate((scrollY) => window.scrollTo({ top: scrollY, behavior: "instant" }), storyScrollRange.top + storyScrollRange.range * 0.18);
    await expect(story).toHaveAttribute("data-active-index", "0");
    await html.evaluate((element) => { element.setAttribute("data-webgl-tier", "low"); });
    await expect(story).toHaveAttribute("data-mode", "static");
    for (const name of ["Restovra", "KavachScan", "Pramanix AI"]) {
      await expect(story.getByRole("heading", { name })).toBeVisible();
    }
    await expect(story.locator(".product-story-stage")).toHaveAttribute("data-particle-budget", "0");
  } else {
    await expect(story).toHaveAttribute("data-mode", "static");
    const staticHeight = await story.evaluate((element) => element.getBoundingClientRect().height);
    expect(staticHeight).toBeGreaterThanOrEqual(2_700);
    for (const name of ["Restovra", "KavachScan", "Pramanix AI"]) {
      await expect(story.getByRole("heading", { name })).toBeVisible();
    }
  }
});

test("mobile and reduced-motion users get unpinned project cards with static symbols", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const story = page.getByTestId("product-morph");
  await expect(story).toHaveAttribute("data-mode", "static");
  await expect(story.getByRole("heading", { name: "Restovra" })).toBeVisible();
  await expect(story.getByRole("heading", { name: "KavachScan" })).toBeVisible();
  await expect(story.getByRole("heading", { name: "Pramanix AI" })).toBeVisible();
  await expect(story.locator(".product-mobile-art")).toHaveCount(3);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(story).toHaveAttribute("data-mode", "static");
  await expect(story.getByRole("heading", { name: "Pramanix AI" })).toBeVisible();
  await expect(story.locator(".product-mobile-art")).toHaveCount(3);
});

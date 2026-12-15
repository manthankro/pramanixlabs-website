import { expect, test } from "@playwright/test";

test("optional homepage scroll animations do not warn on routes without their sections", async ({ page }) => {
  const missingTargets: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning" && /GSAP target|Element not found/.test(message.text())) {
      missingTargets.push(message.text());
    }
  });

  for (const route of ["/", "/about", "/services", "/products/restovra", "/work/restovra"]) {
    await page.goto(route);
    await expect(page.locator(".site-header")).toBeVisible();
    await page.waitForTimeout(120);
  }

  expect(missingTargets).toEqual([]);
});

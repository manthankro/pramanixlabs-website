import { expect, test } from "@playwright/test";

test("WebGL diagnostics are opt-in and expose the selected rendering tier", async ({ page }) => {
  await page.goto("/?debug=1");
  const diagnostics = page.getByTestId("webgl-debug");
  await expect(diagnostics).toBeVisible({ timeout: 5_000 });
  await expect(diagnostics).toContainText(/WEBGL \/ (NONE|LOW|MID|HIGH) \/ \d+ FPS \/ \d+ CALLS/);
  await expect(page.locator("html")).toHaveAttribute("data-webgl-tier", /^(none|low|mid|high)$/);
});

test("reduced-motion preference disables the WebGL renderer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?debug=1");
  await expect(page.getByTestId("webgl-debug")).toContainText("WEBGL / NONE");
  await expect(page.locator("canvas.global-webgl-canvas")).toHaveCount(0);
});

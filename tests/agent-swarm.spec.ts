import { expect, test } from "@playwright/test";

test("agent scenarios update the honest workflow log and report the full task swarm", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const swarm = page.getByTestId("agent-swarm");
  await expect(swarm).toHaveAttribute("data-agent-count", "180");
  await expect(swarm.getByText("ACTIVE HAND-OFF")).toBeVisible();
  await expect(swarm.getByText("SOURCES", { exact: true })).toBeVisible();
  await expect(swarm.getByText("Illustrative simulation only · Not a live agent execution")).toBeVisible();

  const scenarios = swarm.getByRole("group", { name: "Choose an illustrative agent scenario" });
  await scenarios.getByRole("button", { name: "Customer support" }).click();
  await expect(swarm.getByText("HUMAN REVIEW", { exact: true })).toBeVisible();
  await expect(swarm.getByText("Flagging for human review")).toBeVisible();
  await expect(scenarios.getByRole("button", { name: "Customer support" })).toHaveAttribute("aria-pressed", "true");
  await expect(swarm).toHaveAttribute("data-renderer", "static");
  await expect(swarm.getByLabel(/180 simulated agents routing work/)).toBeVisible();

  await scenarios.getByRole("button", { name: "Operations workflow" }).click();
  await expect(swarm.getByText("CONNECTED TOOLS", { exact: true })).toBeVisible();
  await expect(swarm.getByText("Updating connected systems")).toBeVisible();
});

test("mid and low GPU tiers use the bounded Canvas2D swarm, then return to static content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const swarm = page.getByTestId("agent-swarm");
  await page.locator("html").evaluate((element) => element.setAttribute("data-webgl-tier", "low"));
  await expect(swarm).toHaveAttribute("data-renderer", "canvas");
  await expect(swarm.locator(".agent-canvas")).toBeAttached();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(swarm).toHaveAttribute("data-renderer", "static");
  await expect(swarm.locator(".agent-static-scene")).toBeVisible();
  await expect(swarm.locator(".agent-canvas")).toHaveCount(0);
});

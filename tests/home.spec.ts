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

test("cyan grid beams travel in staggered directions and stop for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const beams = page.locator(".animated-grid-beam");
  await expect(beams).toHaveCount(30);
  const motion = await beams.evaluateAll((elements) => elements.slice(0, 6).map((element) => {
    const style = getComputedStyle(element);
    return { name: style.animationName, duration: style.animationDuration };
  }));
  expect(new Set(motion.map((beam) => beam.name)).size).toBeGreaterThan(1);
  expect(new Set(motion.map((beam) => beam.duration)).size).toBeGreaterThan(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect.poll(() => beams.first().evaluate((element) => getComputedStyle(element.parentElement!).display)).toBe("none");
});

test("homepage fits required viewport sizes and settles immediately with reduced motion", async ({ page }) => {
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      mainBackground: getComputedStyle(document.querySelector("main")!).backgroundColor,
      heroBackground: getComputedStyle(document.querySelector<HTMLElement>(".hero-section")!).backgroundColor,
    }));
    expect(dimensions.documentWidth, JSON.stringify({ viewport, ...dimensions })).toBeLessThanOrEqual(dimensions.width);
    expect(dimensions.bodyWidth, JSON.stringify({ viewport, ...dimensions })).toBeLessThanOrEqual(dimensions.width);
    expect(dimensions.mainBackground).toBe("rgba(0, 0, 0, 0)");
    expect(dimensions.heroBackground).toBe("rgba(0, 0, 0, 0)");
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator(".boot-sequence")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: /Intelligence, made provable/i })).toBeVisible();
  const reducedMotion = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    gridDisplay: getComputedStyle(document.querySelector<HTMLElement>(".animated-grid-beams")!).display,
  }));
  expect(reducedMotion.documentWidth).toBeLessThanOrEqual(reducedMotion.width);
  expect(reducedMotion.gridDisplay).toBe("none");
});

test("Polarity launch is homepage-only, skippable, and explains its prize", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByTestId("polarity-trigger");
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.getByRole("status", { name: "Entering Polarity Reflex challenge" })).toBeVisible();
  await page.keyboard.press("Escape");
  const intro = page.getByRole("dialog", { name: /Polarity Reflex Challenge/i });
  await expect(intro).toBeVisible();
  await expect(intro).toContainText("Prize: High-Priority List access");
  await expect(intro).toContainText("PX-PRIORITY-01");
  await expect(intro).toContainText("not a paid SLA or a delivery guarantee");
  await expect(intro.getByRole("radio", { name: /Standard Mode/i })).toHaveAttribute("aria-checked", "true");
  await intro.getByRole("button", { name: /Exit Polarity Reflex/i }).click();

  for (const route of ["/products", "/agents", "/services", "/work", "/about", "/contact", "/legal/privacy", "/legal/terms"]) {
    await page.goto(route);
    await expect(page.locator(".boot-sequence")).toHaveCount(0);
    await expect(page.getByTestId("polarity-trigger")).toHaveCount(0);
  }
});

test("reduced motion opens Polarity without the extreme transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByTestId("polarity-trigger").click();
  await expect(page.locator(".polarity-launch")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: /Polarity Reflex Challenge/i })).toBeVisible();
});

test("secondary pages stay within supported widths and never replay the hero entry", async ({ page }) => {
  const viewports = [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ];
  for (const route of ["/products", "/agents", "/services", "/work", "/about", "/contact", "/legal/privacy", "/legal/terms"]) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(route);
      const widths = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      expect(widths.document, `${route} ${viewport.width}: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(widths.client);
      expect(widths.body, `${route} ${viewport.width}: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(widths.client);
      await expect(page.locator(".boot-sequence")).toHaveCount(0);
      await expect(page.getByTestId("polarity-trigger")).toHaveCount(0);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/products", "/agents", "/services", "/work", "/about", "/contact", "/legal/privacy", "/legal/terms"]) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    const widths = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(widths.document, `${route} reduced motion: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(widths.client);
    expect(widths.body, `${route} reduced motion: ${JSON.stringify(widths)}`).toBeLessThanOrEqual(widths.client);
    await expect(page.locator(".boot-sequence")).toHaveCount(0);
    await expect(page.getByTestId("polarity-trigger")).toHaveCount(0);
  }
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

test("project enquiry scrolls inside its window and restores the page position on close", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: 2200, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const pageScrollBefore = await page.evaluate(() => window.scrollY);
  expect(pageScrollBefore).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Toggle navigation" }).evaluate((button: HTMLButtonElement) => button.click());
  await page.getByRole("button", { name: /Start a project/i }).click();
  const dialog = page.getByRole("dialog", { name: "Start with the problem." });
  await expect(dialog).toBeVisible();
  const pageScrollWithDialogOpen = await page.evaluate(() => window.scrollY);
  const scrollPanel = dialog.locator(".project-dialog-frame");
  const scrollMetrics = await scrollPanel.evaluate((element) => ({
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }));
  expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight);

  await page.mouse.move(187, 405);
  await page.mouse.wheel(0, 520);
  await expect.poll(() => scrollPanel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await expect(page.evaluate(() => window.scrollY)).resolves.toBe(pageScrollWithDialogOpen);

  await dialog.getByRole("button", { name: "Close project enquiry" }).click();
  await expect(dialog).not.toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(pageScrollBefore);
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

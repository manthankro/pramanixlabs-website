import { expect, test } from "@playwright/test";

test("hero copy and its architectural fallback render with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Intelligence, made provable." })).toBeVisible();
  const hero = page.getByTestId("hero-liquid");
  await expect(hero).toHaveAttribute("data-render-mode", "static");
  await expect.poll(() => hero.evaluate((element) => getComputedStyle(element.querySelector(".liquid-top")!).backgroundImage)).toContain("hero-architecture.svg");

  await context.close();
});

test("hero remains static and readable when the browser cannot create WebGL2", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = function (contextId: string, ...args: unknown[]) {
      if (contextId === "webgl2") return null;
      return null;
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/?debug=1");

  await expect(page.getByRole("heading", { level: 1, name: "Intelligence, made provable." })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-webgl-tier", "none");
  await expect(page.getByTestId("hero-liquid")).toHaveAttribute("data-render-mode", "static");
  await expect(page.locator("canvas.global-webgl-canvas")).toHaveCount(0);
});

test("reduced motion keeps the static blueprint reveal and skips the WebGL canvas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Intelligence, made provable." })).toBeVisible();
  await expect(page.getByTestId("hero-liquid")).toHaveAttribute("data-render-mode", "static");
  await expect(page.locator(".hero-liquid .liquid-bottom")).toBeVisible();
  await expect(page.locator("canvas.global-webgl-canvas")).toHaveCount(0);
});

test("low-tier hero keeps a static blueprint hint and responds to pointer movement", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByTestId("hero-liquid");
  await hero.evaluate((element) => { element.setAttribute("data-render-mode", "static-low"); });
  await expect(hero.locator(".liquid-bottom")).toBeVisible();

  const bounds = await hero.boundingBox();
  if (!bounds) throw new Error("Hero artwork was not laid out");
  await page.mouse.move(bounds.x + bounds.width * 0.72, bounds.y + bounds.height * 0.38);
  await expect.poll(() => hero.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--mx")))).toBeCloseTo(72, 1);
  await expect.poll(() => hero.evaluate((element) => Number.parseFloat(element.style.getPropertyValue("--my")))).toBeCloseTo(38, 1);
});

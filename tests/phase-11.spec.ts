import { expect, test, devices } from "@playwright/test";

test("layout survives repeated viewport and orientation changes", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("margin", "0px");
  await expect(page.locator(".boot-sequence")).toBeHidden();
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 320, height: 740 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await expect(page.locator("main h1").first()).toBeVisible();
    const overflow = await page.evaluate(() => {
      const viewportWidth = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll<HTMLElement>("body *")]
        .map(element => {
          const bounds = element.getBoundingClientRect();
          return { selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${typeof element.className === "string" && element.className ? `.${element.className.trim().replace(/\s+/g, ".")}` : ""}`, left: Math.round(bounds.left), right: Math.round(bounds.right), width: Math.round(bounds.width), scrollWidth: element.scrollWidth };
        })
        .filter(element => element.right > viewportWidth + 1 || element.left < -1)
        .sort((left, right) => right.right - left.right)
        .slice(0, 8);
      return { viewport: viewportWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth, offenders };
    });
    expect(overflow.document, JSON.stringify({ requested: viewport, ...overflow })).toBeLessThanOrEqual(overflow.viewport);
    expect(overflow.body, JSON.stringify({ requested: viewport, ...overflow })).toBeLessThanOrEqual(overflow.viewport);
  }
});

test("rapid reverse scrolling preserves readable sections and raises no runtime errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (let index = 0; index < 12; index += 1) {
    await page.mouse.wheel(0, 900);
    await page.mouse.wheel(0, -1100);
  }
  await expect(page.locator("#manifesto")).toBeAttached();
  await expect(page.locator("#products h2").first()).toBeAttached();
  await expect(page.locator("#contact h2").first()).toBeAttached();
  expect(pageErrors).toEqual([]);
});

test("browser back and forward keeps route content and the shared canvas count stable", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products");
  const canvasCount = await page.locator("canvas.global-webgl-canvas").count();
  await page.locator('a[href="/work"]').first().click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator("main h1")).toContainText("Shipped");
  await page.goBack();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.locator("main h1")).toContainText("Three tools");
  await page.goForward();
  await expect(page).toHaveURL(/\/work$/);
  expect(await page.locator("canvas.global-webgl-canvas").count()).toBe(canvasCount);
  expect(pageErrors).toEqual([]);
});

test("switching between tabs preserves both routes without runtime errors", async ({ page, context }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/services");
  const background = await context.newPage();
  await background.goto("/");
  await background.bringToFront();
  await expect(background.locator("main h1")).toContainText(/Intelligence/i);
  await page.bringToFront();
  await expect(page.locator("main h1")).toContainText("From first idea");
  expect(pageErrors).toEqual([]);
  await background.close();
});

test("product routes remain usable on a touch-device viewport", async ({ browser }) => {
  const context = await browser.newContext({ ...devices["iPhone 13"] });
  try {
    const page = await context.newPage();
    await page.goto("/products/kavachscan");
    await expect(page.locator("main h1")).toContainText("KavachScan");
    await expect(page.getByRole("button", { name: "View project details" })).toBeVisible();
    await page.getByRole("button", { name: "View project details" }).tap();
    await expect(page.getByRole("heading", { name: "KavachScan", level: 2 })).toBeVisible();
    const dimensions = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll<HTMLElement>("body *")]
        .map(element => {
          const bounds = element.getBoundingClientRect();
          return { selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${typeof element.className === "string" && element.className ? `.${element.className.trim().replace(/\s+/g, ".")}` : ""}`, left: Math.round(bounds.left), right: Math.round(bounds.right), width: Math.round(bounds.width) };
        })
        .filter(element => element.right > viewport + 1 || element.left < -1)
        .sort((left, right) => right.right - left.right)
        .slice(0, 8);
      return { viewport, document: document.documentElement.scrollWidth, offenders };
    });
    expect(dimensions.document, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport);
  } finally {
    await context.close();
  }
});

test("uncached inner routes remain readable on a throttled 3G connection", async ({ page, context }) => {
  const session = await context.newCDPSession(page);
  try {
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 400,
      downloadThroughput: 400 * 1024 / 8,
      uploadThroughput: 100 * 1024 / 8,
      connectionType: "cellular3g",
    });
    await page.goto("/work/kavachscan", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await expect(page.locator("main h1")).toContainText("KavachScan", { timeout: 10_000 });
  } finally {
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    }).catch(() => undefined);
    await session.detach();
  }
});

test("repeated client-side route mounts remain stable across a long navigation sequence", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products");
  const routeTargets = [
    ["/work", "Shipped"],
    ["/about", "An independent studio"],
    ["/services", "From first idea"],
    ["/contact", "Tell us what"],
    ["/products", "Three tools"],
  ] as const;
  for (let cycle = 0; cycle < 4; cycle += 1) {
    for (const [href, heading] of routeTargets) {
      await page.locator(`a[href="${href}"]`).first().click();
      await expect(page.locator("main h1")).toContainText(heading);
    }
  }
  expect(await page.locator("canvas.global-webgl-canvas").count()).toBeLessThanOrEqual(1);
  expect(pageErrors).toEqual([]);
});

test("WebGL renderer responds to context loss and restoration when supported", async ({ page }) => {
  await page.goto("/?debug=1");
  const canvas = page.locator("canvas.global-webgl-canvas");
  if (!(await canvas.count())) test.skip(true, "This Chromium runtime did not initialize WebGL.");

  const result = await page.evaluate(async () => {
    const canvasElement = document.querySelector<HTMLCanvasElement>("canvas.global-webgl-canvas");
    const gl = canvasElement?.getContext("webgl2");
    const extension = gl?.getExtension("WEBGL_lose_context");
    if (!canvasElement || !extension) return "unsupported";
    const lost = new Promise<boolean>(resolve => canvasElement.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      resolve(true);
    }, { once: true }));
    extension.loseContext();
    if (!(await Promise.race([lost, new Promise<boolean>(resolve => window.setTimeout(() => resolve(false), 2500))]))) return "loss-timeout";
    const restored = new Promise<boolean>(resolve => canvasElement.addEventListener("webglcontextrestored", () => resolve(true), { once: true }));
    extension.restoreContext();
    return await Promise.race([restored.then(ok => ok ? "restored" : "restore-failed"), new Promise<string>(resolve => window.setTimeout(() => resolve("restore-timeout"), 5000))]);
  });
  if (result === "unsupported") test.skip(true, "WEBGL_lose_context is unavailable in this Chromium runtime.");
  expect(result).toBe("restored");
});

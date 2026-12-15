import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["restovra", "kavachscan", "pramanix-ai", "second-life-id", "pramanix-shelf-reading-room"];
const publicRoutes = [
  "/", "/products", ...slugs.map(slug => "/products/" + slug),
  "/agents", "/services", "/work", ...slugs.map(slug => "/work/" + slug),
  "/about", "/contact", "/legal/privacy", "/legal/terms", "/a-phase-ten-missing-route",
];

test("public inner routes have unique titles, canonicals and Open Graph descriptions", async ({ page }) => {
  test.setTimeout(60_000);
  const titles = new Set<string>();
  const canonicals = new Set<string>();
  for (const route of publicRoutes) {
    await page.goto(route);
    const title = await page.title();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    const description = await page.locator('meta[property="og:description"]').getAttribute("content");
    expect(title, route + " title").not.toBe("");
    expect(canonical, route + " canonical").toBeTruthy();
    expect(description, route + " Open Graph description").toBeTruthy();
    expect(titles.has(title), route + " title must be unique").toBe(false);
    if (!route.startsWith("/a-phase-ten-missing")) expect(canonicals.has(canonical!), route + " canonical must be unique").toBe(false);
    titles.add(title);
    if (canonical) canonicals.add(canonical);
  }
});

test("all public routes are axe-clean", async ({ page }) => {
  test.setTimeout(90_000);
  const failures: string[] = [];
  for (const route of publicRoutes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    failures.push(...results.violations.map(violation => `${route}: ${violation.id} (${violation.impact}) [${violation.nodes.map(node => node.target.join(" ")).join("; ")}]`));
  }
  expect(failures).toEqual([]);
});

test("product device details flip accessibly and keep the persistent canvas mounted across routes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products/restovra");
  const canvas = page.locator("canvas.global-webgl-canvas");
  const canvasCount = await canvas.count();
  await expect(page.getByTestId("product-device")).toBeVisible();
  await page.getByRole("button", { name: "View project details" }).click();
  await expect(page.getByRole("heading", { name: "Restovra", level: 2 })).toBeVisible();
  await expect(page.locator(".product-device-back")).toHaveAttribute("aria-hidden", "false");
  await page.getByRole("button", { name: "Back to overview" }).click();
  await expect(page.locator(".product-device-front")).toHaveAttribute("aria-hidden", "false");

  await page.getByRole("link", { name: "All products" }).click();
  await expect(page).toHaveURL(/\/products$/);
  expect(await canvas.count()).toBe(canvasCount);
});

test("sitemap includes indexable route profiles and published legal pages, and excludes private utilities", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  expect(xml).toContain("/products/restovra");
  expect(xml).toContain("/work/kavachscan");
  expect(xml).not.toContain("/admin");
  expect(xml).not.toContain("/styleguide");
  expect(xml).toContain("/legal/privacy");
  expect(xml).toContain("/legal/terms");
  const robotsResponse = await request.get("/robots.txt");
  const robots = await robotsResponse.text();
  expect(robotsResponse.ok()).toBeTruthy();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /styleguide");
});

test("unknown routes have the accessible 404 recovery path and an art fallback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/phase-ten-not-found");
  await expect(page.getByRole("heading", { name: /This path/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Return to the studio" })).toHaveAttribute("href", "/");
  await expect(page.locator(".not-found-static")).toBeAttached();
});

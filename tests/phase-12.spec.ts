import { expect, test } from "@playwright/test";

test("Next responses include the expected security headers without unused CDN allowances", async ({ page }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();
  const headers = await response!.allHeaders();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).toContain("object-src 'none'");
  expect(headers["content-security-policy"]).toContain("https://*.supabase.co");
  expect(headers["content-security-policy"]).not.toContain("fonts.googleapis.com");
  expect(headers["content-security-policy"]).not.toContain("cdn.tailwindcss.com");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["x-powered-by"]).toBeUndefined();
  if (headers["content-security-policy"].includes("upgrade-insecure-requests")) {
    expect(headers["strict-transport-security"]).toContain("max-age=31536000");
    expect(headers["content-security-policy"]).not.toContain("'unsafe-eval'");
  }
});

test("only the homepage preloads its first-view architecture artwork", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="preload"][as="image"][href="/hero-architecture.svg"]')).toHaveCount(1);
  const aboutResponse = await page.request.get("/about");
  expect(await aboutResponse.text()).not.toContain('href="/hero-architecture.svg"');
});

test("parent company lockups use the supplied Pramanix Labs mark and wordmark", async ({ page }) => {
  await page.goto("/");
  const headerBrand = page.locator(".site-header .brand-lockup");
  await expect(headerBrand).toContainText("PRAMANIX LABS");
  await expect(headerBrand.locator("svg")).toHaveCount(1);
  const footerBrand = page.locator(".site-footer .brand-lockup");
  await expect(footerBrand).toContainText("PRAMANIX LABS");
  await expect(footerBrand.locator("svg")).toHaveCount(1);
});

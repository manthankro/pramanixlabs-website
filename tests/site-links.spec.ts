import { expect, test } from "@playwright/test";

const routes = [
  "/", "/products", "/products/restovra", "/products/kavachscan", "/products/pramanix-ai",
  "/agents", "/services", "/work", "/work/restovra", "/work/kavachscan", "/work/pramanix-ai",
  "/about", "/contact", "/legal/privacy", "/legal/terms",
];

test("public navigation links resolve and external new tabs are protected", async ({ page, request, baseURL }) => {
  test.setTimeout(60_000);
  if (!baseURL) throw new Error("Playwright baseURL is required");
  const origin = new URL(baseURL).origin;
  const destinations = new Set<string>();
  const rootIds = new Set<string>();

  await page.goto("/");
  for (const id of await page.locator("[id]").evaluateAll(elements => elements.map(element => element.id))) rootIds.add(id);

  for (const route of routes) {
    await page.goto(route);
    const links = await page.locator("a[href]").evaluateAll(elements => elements.map(element => ({
      href: (element as HTMLAnchorElement).href,
      target: (element as HTMLAnchorElement).target,
      rel: (element as HTMLAnchorElement).rel,
    })));

    for (const link of links) {
      const url = new URL(link.href);
      if (url.protocol === "mailto:" || url.protocol === "tel:") continue;
      if (url.origin !== origin) {
        if (link.target === "_blank") expect(link.rel).toMatch(/noopener|noreferrer/i);
        continue;
      }

      const destination = `${url.pathname}${url.search}`;
      destinations.add(destination);
      if (url.hash && url.pathname === "/") {
        expect(rootIds.has(decodeURIComponent(url.hash.slice(1))), `${route} -> ${url.hash}`).toBe(true);
      }
    }
  }

  const failures: string[] = [];
  for (const destination of destinations) {
    const response = await request.get(new URL(destination, origin).toString());
    if (!response.ok()) failures.push(`${destination}: ${response.status()}`);
  }
  expect(failures).toEqual([]);
});

import { expect, test } from "@playwright/test";

test("boot intro hands off to the animated homepage mark and it replays after scrolling back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    window.sessionStorage.clear();
    let startedAt: number | null = null;
    document.addEventListener("animationstart", event => {
      if (event.target instanceof Element && event.target.matches(".boot-sequence-center") && event.animationName === "entry-mark-settle") {
        startedAt = performance.now();
      }
    });
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node instanceof Element && node.matches(".boot-sequence") && startedAt !== null) {
            (window as Window & { __entryDuration?: number }).__entryDuration = performance.now() - startedAt;
            observer.disconnect();
          }
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto("/", { waitUntil: "commit" });

  const stage = page.locator(".hero-mark-stage");
  await expect(page.locator(".boot-sequence")).toBeVisible();
  await expect(stage).toHaveClass(/is-animating/, { timeout: 5000 });
  await expect(stage.locator(".brand-mark-left")).toHaveCSS("animation-name", "home-mark-left-cycle");
  await expect(stage.locator(".brand-mark-right")).toHaveCSS("animation-name", "home-mark-right-cycle");
  await expect(stage.locator(".wordmark-particle").first()).toHaveCSS("animation-name", "home-wordmark-particle");
  await expect(page.locator(".boot-sequence")).toHaveCount(0, { timeout: 1500 });
  const entryDuration = await page.evaluate(() => (window as Window & { __entryDuration?: number }).__entryDuration ?? Infinity);
  expect(entryDuration).toBeLessThan(1100);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(stage).not.toHaveClass(/is-animating/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(stage).toHaveClass(/is-animating/);
});

test("reduced motion keeps the homepage mark still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stage = page.locator(".hero-mark-stage");
  await expect(page.locator(".boot-sequence")).toHaveCount(0);
  await expect(stage.locator(".brand-mark-left")).toHaveCSS("animation-name", "none");
  await expect(stage.locator(".wordmark-letter").first()).toHaveCSS("animation-name", "none");
});

test("entry reveal can be bypassed by keyboard or pointer without blocking the hero", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => window.sessionStorage.clear());
  await page.goto("/");
  const intro = page.locator(".boot-sequence");
  for (const key of ["Escape", "Enter", " "]) {
    if (await page.locator("main").count()) await page.evaluate(() => window.sessionStorage.clear());
    await page.goto("/");
    await expect(intro).toBeVisible();
    await page.keyboard.press(key);
    await expect(intro).toHaveCount(0);
  }
  await page.evaluate(() => window.sessionStorage.clear());
  await page.goto("/");
  await expect(intro).toBeVisible();
  await intro.click({ position: { x: 18, y: 18 } });
  await expect(intro).toHaveCount(0);
  const explore = page.getByRole("link", { name: /EXPLORE SYSTEMS/ });
  await expect(explore).toBeVisible();
  await explore.click();
  await expect(page).toHaveURL(/#products$/);
});

test("hero entry stays inside the viewport during and after expansion", async ({ page }) => {
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => window.sessionStorage.clear());
    await page.goto("/");
    await expect(page.locator(".boot-sequence")).toBeVisible();
    const during = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      frameTransform: getComputedStyle(document.querySelector<HTMLElement>(".boot-sequence-frame")!).transform,
      offenders: [...document.querySelectorAll<HTMLElement>("body *")].map(element => {
        const rect = element.getBoundingClientRect();
        return { selector: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}${typeof element.className === "string" && element.className ? `.${element.className.trim().replace(/\s+/g, ".")}` : ""}`, left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
      }).filter(element => element.right > document.documentElement.clientWidth + 1).slice(0, 8),
    }));
    expect(during.scrollWidth, JSON.stringify(during)).toBeLessThanOrEqual(during.width);
    expect(during.frameTransform).not.toBe("none");
    await expect(page.locator(".boot-sequence")).toHaveClass(/is-expanding/);
    const duringExpansion = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(duringExpansion.scrollWidth).toBeLessThanOrEqual(duringExpansion.width);
    await expect(page.locator(".boot-sequence")).toHaveCount(0, { timeout: 1500 });
    const after = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      canvas: getComputedStyle(document.querySelector<HTMLElement>(".hero-section")!).backgroundColor,
      headline: getComputedStyle(document.querySelector<HTMLElement>(".hero-title")!).color,
    }));
    expect(after.scrollWidth).toBeLessThanOrEqual(after.width);
    // The page canvas stays obsidian on body; the hero is transparent so the animated grid can show through.
    expect(after.canvas).toBe("rgba(0, 0, 0, 0)");
    expect(after.headline).toBe("rgb(255, 255, 255)");
  }
});

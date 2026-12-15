import { expect, test } from "@playwright/test";

test("homepage content remains readable with JavaScript disabled", async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });

  try {
    await page.goto("/");
    const main = page.locator("main");

    await expect(main).toBeVisible();
    await expect(main.locator(":scope > section")).toHaveCount(9);

    for (const section of [
      ".hero-section",
      "#manifesto",
      "#products",
      "#agents",
      "#services",
      "#work",
      "#process",
      ".proof-section",
      "#contact",
    ]) {
      await expect(main.locator(section)).toBeVisible();
    }

    await expect(main.getByRole("heading", { level: 1 })).toContainText(/INTELLIGENCE/i);
    await expect(main.getByRole("heading", { name: /Trust is built/ })).toBeVisible();
    await expect(main.getByRole("heading", { name: /Tell us what you're building/i })).toBeVisible();
    const agents = main.locator("#agents");
    await expect(agents.getByRole("heading", { name: /Agents that work while you don't/ })).toBeVisible();
    await expect(agents.getByText("PROJECT SCOPE / EVIDENCE BOUNDARIES")).toBeVisible();
    await expect(agents.getByText("EVIDENCE NOT CONNECTED")).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "Restovra" })).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "KavachScan" })).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "Pramanix AI" })).toBeVisible();
    await expect(main.locator("#contact .contact-form")).toBeVisible();
  } finally {
    await page.close();
  }
});

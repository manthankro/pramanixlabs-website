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

    await expect(main.getByRole("heading", { level: 1 })).toContainText("Intelligence");
    await expect(main.getByRole("heading", { name: /Trust is built/ })).toBeVisible();
    await expect(main.getByRole("heading", { name: /Let's build/ })).toBeVisible();
    const agents = main.locator("#agents");
    await expect(agents.getByRole("heading", { name: /Agents that work while you don't/ })).toBeVisible();
    await expect(agents.getByText("180 AGENTS / TASK TARGETS / SIMULATED")).toBeVisible();
    await expect(agents.getByRole("button", { name: "Research assistant" })).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "Restovra" })).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "KavachScan" })).toBeVisible();
    await expect(main.locator("#products").getByRole("heading", { name: "Pramanix AI" })).toBeVisible();
    await expect(main.getByRole("link", { name: /Start a project/ })).toBeVisible();
  } finally {
    await page.close();
  }
});

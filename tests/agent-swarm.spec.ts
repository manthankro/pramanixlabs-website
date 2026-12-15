import { expect, test } from "@playwright/test";

test("proof ledger switches project records with accessible tab semantics", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const ledger = page.getByRole("region", { name: "PROJECT SCOPE / EVIDENCE BOUNDARIES" });
  const restovra = ledger.getByRole("tab", { name: /Restovra/ });
  const kavachScan = ledger.getByRole("tab", { name: /KavachScan/ });
  await expect(restovra).toHaveAttribute("aria-selected", "true");
  await expect(ledger.getByRole("tabpanel")).toContainText("SQLite and PostgreSQL backups");
  await expect(ledger.getByText("EVIDENCE NOT CONNECTED")).toBeVisible();

  await restovra.focus();
  await page.keyboard.press("ArrowRight");
  await expect(kavachScan).toHaveAttribute("aria-selected", "true");
  await expect(ledger.getByRole("tabpanel")).toContainText("consent-first, read-only website and email security checker");
  await expect(ledger.getByRole("tabpanel")).toContainText("not a penetration test");

  await ledger.getByRole("tab", { name: /Pramanix AI/ }).click();
  await expect(ledger.getByRole("tabpanel")).toContainText("AI engineering mentor and capstone companion");
});

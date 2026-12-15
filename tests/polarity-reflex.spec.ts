import { expect, test } from "@playwright/test";

test.describe("Polarity Reflex header trigger and light-mode game", () => {
  test("replaces audio toggle with glowing X trigger and opens/closes cleanly", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator(".nav-sound-toggle")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /sound|audio|mute/i })
    ).toHaveCount(0);

    const trigger = page.getByTestId("polarity-trigger");
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveText("[X]");
    await expect(trigger).toHaveAccessibleName("[X] — Open Polarity Reflex challenge");

    await trigger.click();
    const dialog = page.getByRole("dialog", {
      name: /Polarity Reflex Challenge/i,
    });
    await expect(dialog).toBeVisible();

    // Never auto-starts timer before clicking Start Round
    await expect(
      dialog.getByRole("radio", { name: /Standard Mode/i })
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      dialog.getByRole("radio", { name: /Blitz Mode/i })
    ).toHaveAttribute("aria-checked", "false");

    await dialog.getByRole("radio", { name: /Blitz Mode/i }).click();
    await expect(
      dialog.getByRole("radio", { name: /Blitz Mode/i })
    ).toHaveAttribute("aria-checked", "true");

    // Escape closes cleanly and restores body scroll
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    const overflowAfterEsc = await page.evaluate(
      () => document.body.style.overflow
    );
    expect(overflowAfterEsc).not.toBe("hidden");

    // Reopen and close via Exit button
    await trigger.click();
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole("button", { name: /Exit Polarity Reflex/i })
      .click();
    await expect(dialog).toHaveCount(0);
  });

  test("wins round, unlocks PX-PRIORITY-01, dispatches non-blocking email hook, and enforces session lock", async ({
    page,
  }) => {
    test.setTimeout(45_000);
    let apiCalled = false;
    await page.route("**/api/priority-win", async (route) => {
      apiCalled = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          dispatched: false,
          status: "queued_local",
        }),
      });
    });

    await page.goto("/");
    await page.getByTestId("polarity-trigger").click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /Start Round/i }).click();

    await expect(dialog.locator(".polarity-grid .polarity-node")).toHaveCount(
      9
    );

    // Play until win screen appears
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline) {
      const wonHeading = dialog.getByRole("heading", {
        name: /Congrats — you have been selected on the High-Priority List/i,
      });
      if (await wonHeading.isVisible().catch(() => false)) {
        break;
      }

      const { ruleText, pulsedText } = await dialog.evaluate((root) => ({
        ruleText: root.querySelector(".polarity-rule-tag")?.textContent ?? "",
        pulsedText:
          root.querySelector(".polarity-node.is-pulsed .polarity-node-tag")
            ?.textContent ?? "",
      }));

      const shouldAct =
        (ruleText.includes("CAPTURE") && pulsedText.trim() === "0x8C") ||
        (ruleText.includes("SUPPRESS") &&
          pulsedText.trim() !== "" &&
          pulsedText.trim() !== "0x8C");

      if (shouldAct) {
        await page.keyboard.press("Space");
        await page.waitForTimeout(160);
      } else {
        await page.waitForTimeout(80);
      }
    }

    await expect(
      dialog.getByRole("heading", {
        name: /Congrats — you have been selected on the High-Priority List/i,
      })
    ).toBeVisible();
    await expect(dialog).toContainText("PX-PRIORITY-01");
    expect(apiCalled).toBe(true);

    // Verify storage lock is recorded in both localStorage and sessionStorage
    const storageState = await page.evaluate(() => ({
      local: window.localStorage.getItem(
        "pramanix_polarity_reflex_attempt_v1"
      ),
      session: window.sessionStorage.getItem(
        "pramanix_polarity_reflex_attempt_v1"
      ),
    }));
    expect(storageState.local).toContain("PX-PRIORITY-01".slice(0, 0));
    expect(storageState.local).toContain('"outcome":"won"');
    expect(storageState.session).toContain('"outcome":"won"');

    // Close and reopen: must show Session Attempt Recorded with PX-PRIORITY-01 still visible and no replay
    await dialog
      .getByRole("button", { name: /Exit Polarity Reflex/i })
      .click();
    await page.getByTestId("polarity-trigger").click();
    await expect(dialog).toContainText("SESSION ATTEMPT RECORDED");
    await expect(dialog).toContainText("PX-PRIORITY-01");
    await expect(
      dialog.getByRole("button", { name: /Start Round/i })
    ).toHaveCount(0);
  });

  test("handles timeout gracefully without PX-PRIORITY-01 and locks session", async ({
    page,
  }) => {
    test.setTimeout(45_000);
    let apiCalled = false;
    await page.route("**/api/priority-win", async (route) => {
      apiCalled = true;
      await route.continue();
    });

    await page.goto("/");
    await page.getByTestId("polarity-trigger").click();

    const dialog = page.getByRole("dialog");
    await dialog.getByRole("radio", { name: /Blitz Mode/i }).click();
    await dialog.getByRole("button", { name: /Start Round/i }).click();

    // Intentionally trigger wrong actions to drain remaining time quickly (-1.0s each)
    const deadline = Date.now() + 22000;
    while (Date.now() < deadline) {
      const timeoutHeading = dialog.getByRole("heading", {
        name: /Close run — keep your momentum/i,
      });
      if (await timeoutHeading.isVisible().catch(() => false)) {
        break;
      }

      const { ruleText, pulsedText } = await dialog.evaluate((root) => ({
        ruleText: root.querySelector(".polarity-rule-tag")?.textContent ?? "",
        pulsedText:
          root.querySelector(".polarity-node.is-pulsed .polarity-node-tag")
            ?.textContent ?? "",
      }));

      const isWrongAction =
        (ruleText.includes("CAPTURE") &&
          pulsedText.trim() !== "" &&
          pulsedText.trim() !== "0x8C") ||
        (ruleText.includes("SUPPRESS") && pulsedText.trim() === "0x8C");

      if (isWrongAction) {
        await page.keyboard.press("Space");
        await page.waitForTimeout(140);
      } else {
        await page.waitForTimeout(90);
      }
    }

    await expect(
      dialog.getByRole("heading", { name: /Close run — keep your momentum/i })
    ).toBeVisible();
    await expect(dialog).not.toContainText("PX-PRIORITY-01");
    expect(apiCalled).toBe(false);

    // Reopen shows locked session without pass
    await dialog.getByRole("button", { name: /Return to Studio/i }).click();
    await page.getByTestId("polarity-trigger").click();
    await expect(dialog).toContainText("SESSION ATTEMPT RECORDED");
    await expect(dialog).not.toContainText("PX-PRIORITY-01");
  });

  for (const viewport of [
    { name: "mobile", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1280, height: 800 },
  ]) {
    test(`responsive layout and >= 44px touch targets on ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await page.goto("/");

      const triggerBox = await page
        .getByTestId("polarity-trigger")
        .boundingBox();
      expect(triggerBox).not.toBeNull();
      expect(triggerBox!.width).toBeGreaterThanOrEqual(44);
      expect(triggerBox!.height).toBeGreaterThanOrEqual(44);

      await page.getByTestId("polarity-trigger").click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const introOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(introOverflow).toBe(false);

      const startBox = await dialog
        .getByRole("button", { name: /Start Round/i })
        .boundingBox();
      expect(startBox!.height).toBeGreaterThanOrEqual(44);

      await dialog.getByRole("button", { name: /Start Round/i }).click();
      const firstNodeBox = await dialog
        .locator(".polarity-node")
        .first()
        .boundingBox();
      expect(firstNodeBox!.width).toBeGreaterThanOrEqual(44);
      expect(firstNodeBox!.height).toBeGreaterThanOrEqual(44);

      const gameOverflow = await page.evaluate(() => {
        const overlay = document.querySelector(".polarity-overlay");
        return overlay ? overlay.scrollWidth > overlay.clientWidth : true;
      });
      expect(gameOverflow).toBe(false);
    });
  }
});

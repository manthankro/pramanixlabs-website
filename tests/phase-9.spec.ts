import { expect, test } from "@playwright/test";

test("contact form validates required fields and preserves a local email fallback", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("main .contact-form");
  const send = form.getByRole("button", { name: /Send project request/ });

  await send.click();
  await expect(form.locator('[name="name"]')).toHaveJSProperty("validity.valid", false);

  await form.locator('[name="name"]').fill("Asha Rao");
  await form.locator('[name="email"]').fill("asha@example.com");
  await form.locator('[name="topic"]').selectOption({ label: "Web development" });
  await form.locator('[name="message"]').fill("We need a clear project intake path for our team.");

  await expect(form.getByText("No inquiry is sent until you press Send in your email app.")).toBeVisible();
  await expect(form.getByRole("link", { name: /privacy notice/ })).toBeVisible();
});

test("footer tunnel retains its decorative fallback for reduced-motion visitors", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const tunnel = page.locator(".footer-tunnel");
  await expect(tunnel).toHaveAttribute("aria-hidden", "true");
  await expect(tunnel).toHaveAttribute("data-render-mode", "static");
  await expect(page.locator(".footer-hyperspace")).toBeAttached();
});

test("desktop high-tier rendering mounts the instanced footer tunnel on the shared canvas", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  if (!(await page.locator("canvas.global-webgl-canvas").count())) {
    test.skip(true, "This Chromium runtime did not initialize the shared WebGL renderer.");
  }
  await page.locator("html").evaluate(element => element.setAttribute("data-webgl-tier", "high"));
  const tunnel = page.locator(".footer-tunnel");
  await expect(tunnel).toHaveAttribute("data-render-mode", "webgl");
  await expect(tunnel.locator(".footer-tunnel-view")).toBeAttached();
});

test("contact server errors keep all entered form values and announce the failure", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("main .contact-form");
  const name = form.locator('[name="name"]');
  await name.fill("Asha Rao");
  await form.locator('[name="email"]').fill("asha@example.com");
  await form.locator('[name="topic"]').selectOption({ label: "Web development" });
  await form.locator('[name="message"]').fill("We need a new site for our studio team.");

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    test.skip(true, "Set the public Supabase URL and anon key to exercise the server failure state.");
  }

  await page.route("**/functions/v1/submit-inquiry", route => route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ success: false }) }));
  await form.getByRole("button", { name: /Send project request/ }).click();
  await expect(form.locator(".form-message")).toHaveAttribute("role", "status");
  await expect(form.locator(".form-message")).toContainText("couldn't send");
  await expect(name).toHaveValue("Asha Rao");
});

test("contact success is shown only after the endpoint accepts the inquiry", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("main .contact-form");
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    test.skip(true, "Set the public Supabase URL and anon key to exercise the accepted server state.");
  }
  let submitted: Record<string, unknown> | undefined;
  await page.route("**/functions/v1/submit-inquiry", async route => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) });
  });
  await form.locator('[name="name"]').fill("Asha Rao");
  await form.locator('[name="email"]').fill("asha@example.com");
  await form.locator('[name="topic"]').selectOption({ label: "Web development" });
  await form.locator('[name="message"]').fill("We need a new site for our studio team.");
  await form.getByRole("button", { name: /Send project request/ }).click();
  await expect(page.getByRole("heading", { name: "Message received." })).toBeVisible();
  expect(submitted).toEqual({ name: "Asha Rao", email: "asha@example.com", topic: "Web development", message: "We need a new site for our studio team.", company_website: "" });
});

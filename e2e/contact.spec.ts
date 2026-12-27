import { expect, test } from "@playwright/test";
import { siteConfig } from "../config/site";

// Web3Forms is faked with page.route so the test never sends a real email.

test.describe("contact form", () => {
  test.skip(!siteConfig.contactFormAccessKey, "No Web3Forms key in config/site.ts yet");

  test("submits to Web3Forms and shows a thank-you", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("https://api.web3forms.com/submit", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ status: 200, json: { success: true, message: "Email sent successfully!" } });
    });

    await page.goto("/contact");
    await page.getByLabel("Name").fill("E2E Test User");
    await page.getByLabel("Email").fill("e2e-test@example.com");
    await page.getByLabel("Message").fill("This is an automated end-to-end test message.");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.getByText("Thanks for reaching out")).toBeVisible();
    expect(sent).toMatchObject({
      access_key: siteConfig.contactFormAccessKey,
      email: "e2e-test@example.com",
      botcheck: false,
    });
  });

  test("shows an error when Web3Forms rejects the message", async ({ page }) => {
    await page.route("https://api.web3forms.com/submit", (route) =>
      route.fulfill({ status: 400, json: { success: false, message: "Invalid" } }),
    );

    await page.goto("/contact");
    await page.getByLabel("Name").fill("E2E Test User");
    await page.getByLabel("Email").fill("e2e-test@example.com");
    await page.getByLabel("Message").fill("Hello");
    await page.getByRole("button", { name: "Send" }).click();

    await expect(page.getByText(`email ${siteConfig.email} directly`)).toBeVisible();
  });
});

test("falls back to an email link when no Web3Forms key is set", async ({ page }) => {
  test.skip(!!siteConfig.contactFormAccessKey, "Form is configured");
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: siteConfig.email })).toHaveAttribute(
    "href",
    `mailto:${siteConfig.email}`,
  );
});

import { expect, test } from "@playwright/test";

test("journal list opens an article and filters by category", async ({ page }) => {
  await page.goto("/journal");
  await expect(page.getByRole("heading", { level: 1, name: "Journal" })).toBeVisible();

  await page.getByRole("button", { name: "Fitness", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: /Consistency beats intensity/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /Writing prompts that behave/ })).toHaveCount(0);

  await page.getByRole("link", { name: /Consistency beats intensity/ }).click();
  await expect(page).toHaveURL(/\/journal\/consistency-beats-intensity$/);
  await expect(page.getByRole("heading", { level: 1, name: /Consistency beats intensity/ })).toBeVisible();
});

test("prompts can be searched and copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/prompts");
  await expect(page.getByRole("heading", { level: 1, name: "Prompts" })).toBeVisible();

  await page.getByLabel("Search prompts").fill("workout");
  await expect(page.getByRole("heading", { level: 2, name: "Workout plan builder" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Code review assistant" })).toHaveCount(0);

  await page.getByRole("button", { name: "Copy prompt" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("4-week strength training plan");
});

test("nav and homepage link to Journal and Prompts", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("banner");
  await nav.getByRole("link", { name: "Prompts", exact: true }).click();
  await expect(page).toHaveURL(/\/prompts$/);

  await page.goto("/");
  await page.getByRole("link", { name: "Read the Journal →" }).click();
  await expect(page).toHaveURL(/\/journal$/);
});

import { expect, test } from "@playwright/test";

test("/ redirige vers /fr", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/fr");
});

test("/a-propos redirige vers /fr/a-propos", async ({ page }) => {
  await page.goto("/a-propos");
  await expect(page).toHaveURL("/fr/a-propos");
});

for (const path of ["/fr/inexistant", "/de"]) {
  test(`${path} renvoie une 404`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
  });
}

test("la page déclare la langue française", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

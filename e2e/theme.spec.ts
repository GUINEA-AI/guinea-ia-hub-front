import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./helpers";

test.beforeEach(async ({ page }) => {
  await gotoHydrated(page, "/fr");
});

test("le thème est clair par défaut", async ({ page }) => {
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("le choix du thème sombre survit au rechargement", async ({ page }) => {
  await page.getByRole("button", { name: "Changer de thème" }).click();
  await page.getByRole("menuitemradio", { name: "Sombre" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.reload();

  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("les boutons affichent le curseur pointeur", async ({ page }) => {
  const button = page.getByRole("button", { name: "Changer de thème" });
  await expect(button).toHaveCSS("cursor", "pointer");
});

import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./helpers";

test("au clavier, le premier Tab propose d'aller au contenu", async ({ page }) => {
  await page.goto("/fr/a-propos");

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Aller au contenu" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contenu$/);
  await expect(page.getByRole("main")).toBeFocused();
});

test("les liens du header et du footer ne mènent à aucune 404", async ({ page, request }) => {
  await page.goto("/fr");

  const hrefs = await page
    .locator("header a[href^='/fr'], footer a[href^='/fr']")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs.length).toBeGreaterThan(5);

  for (const href of new Set(hrefs)) {
    const response = await request.get(href ?? "");
    expect(response.status(), href ?? "").toBe(200);
  }
});

test.describe("menu mobile", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("s'utilise sans souris et rend le focus au bouton", async ({ page }) => {
    await gotoHydrated(page, "/fr");
    const trigger = page.getByRole("button", { name: "Ouvrir le menu" });

    await trigger.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "À propos" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("se ferme après le choix d'une rubrique", async ({ page }) => {
    await gotoHydrated(page, "/fr");

    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "À propos" }).click();

    await expect(page).toHaveURL("/fr/a-propos");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

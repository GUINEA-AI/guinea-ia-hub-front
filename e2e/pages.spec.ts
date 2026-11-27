import { expect, test } from "@playwright/test";
import { gotoWithTheme, PUBLIC_PAGES, THEMES } from "./helpers";

for (const theme of THEMES) {
  for (const { path, title } of PUBLIC_PAGES) {
    test(`${path} affiche son titre en thème ${theme}, sans défilement horizontal`, async ({
      page,
    }) => {
      await gotoWithTheme(page, path, theme);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBe(0);
    });
  }
}

test("l'accueil affiche les blocs de données simulées", async ({ page }) => {
  await page.goto("/fr");

  await expect(page.getByText("Prochain rendez-vous")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Événements à venir" }).getByRole("listitem"),
  ).toHaveCount(3);
  await expect(
    page.getByRole("region", { name: "Dernières actualités" }).getByRole("listitem"),
  ).toHaveCount(3);
});

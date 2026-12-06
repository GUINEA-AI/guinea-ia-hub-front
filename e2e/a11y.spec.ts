import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ADMIN_PUBLIC_PAGES, gotoWithTheme, PUBLIC_PAGES, THEMES } from "./helpers";

for (const theme of THEMES) {
  for (const { path } of [...PUBLIC_PAGES, ...ADMIN_PUBLIC_PAGES]) {
    test(`${path} n'a aucune violation sérieuse en thème ${theme}`, async ({ page }) => {
      await gotoWithTheme(page, path, theme);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      const blocking = violations
        .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
        .map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(" ")) }));

      expect(blocking).toEqual([]);
    });
  }
}

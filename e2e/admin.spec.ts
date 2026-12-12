import { expect, test, type BrowserContext } from "@playwright/test";

// Sans backend en CI : on ne vérifie que ce que le proxy et la page de connexion font seuls.

const LOGIN_URL = "/fr/admin/connexion";

/** Cookies de session illisibles : le proxy ne peut pas en lire la date d'expiration. */
async function addUnreadableSession(context: BrowserContext, baseURL: string) {
  await context.addCookies(
    ["gia_access", "gia_refresh"].map((name) => ({ name, value: "pas-un-jeton", url: baseURL })),
  );
}

async function sessionCookieNames(context: BrowserContext) {
  return (await context.cookies())
    .map(({ name }) => name)
    .filter((name) => name.startsWith("gia_"));
}

test.describe("garde du back-office", () => {
  for (const [path, next] of [
    ["/fr/admin", "/admin"],
    ["/fr/admin/evenements", "/admin/evenements"],
    ["/fr/admin/evenements?statut=brouillon&page=2", "/admin/evenements?statut=brouillon&page=2"],
  ] as const) {
    test(`${path} sans session renvoie vers la connexion, page demandée gardée`, async ({
      page,
    }) => {
      await page.goto(path);

      await expect(page).toHaveURL((url) => url.pathname === LOGIN_URL);
      expect(new URL(page.url()).searchParams.get("suite")).toBe(next);
      await expect(page.getByRole("heading", { level: 1, name: "Connexion" })).toBeVisible();
    });
  }

  test("une session illisible est effacée et renvoie vers la connexion", async ({
    page,
    context,
    baseURL,
  }) => {
    await addUnreadableSession(context, baseURL ?? "");

    await page.goto("/fr/admin/evenements");

    await expect(page).toHaveURL((url) => url.pathname === LOGIN_URL);
    expect(await sessionCookieNames(context)).toEqual([]);
  });

  test("une session refusée par l'API est effacée, avec un message", async ({
    page,
    context,
    baseURL,
  }) => {
    await addUnreadableSession(context, baseURL ?? "");

    await page.goto(`${LOGIN_URL}?session=expiree`);

    await expect(
      page.getByRole("status").filter({ hasText: "Votre session a pris fin." }),
    ).toBeVisible();
    expect(await sessionCookieNames(context)).toEqual([]);
  });
});

test.describe("page de connexion", () => {
  test("n'est pas indexée", async ({ page }) => {
    await page.goto(LOGIN_URL);

    await expect(page.locator("meta[name='robots']")).toHaveAttribute("content", /noindex/);
  });

  test("montre et masque le mot de passe", async ({ page }) => {
    await page.goto(LOGIN_URL, { waitUntil: "networkidle" });
    const password = page.locator("#password");
    const toggle = page.getByRole("button", { name: "Afficher le mot de passe" });

    await expect(password).toHaveAttribute("type", "password");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(password).toHaveAttribute("type", "text");
  });

  test("ramène au site", async ({ page }) => {
    await page.goto(LOGIN_URL);

    await page.getByRole("link", { name: "Retour au site" }).click();
    await expect(page).toHaveURL("/fr");
  });
});

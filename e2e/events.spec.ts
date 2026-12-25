import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./helpers";

// Données simulées (features/events/mock.ts) : l'atelier et le hackathon ont un lien d'inscription,
// le webinaire n'en a pas, la journée IA et santé est passée.

test.describe("agenda", () => {
  test("passe des événements à venir aux événements passés, et revient avec Retour", async ({
    page,
  }) => {
    await gotoHydrated(page, "/fr/evenements");
    const periods = page.getByRole("navigation", { name: "Période" });
    const upcoming = periods.getByRole("link", { name: /^À venir/ });
    const past = periods.getByRole("link", { name: /^Passés/ });

    await expect(upcoming).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 3 }).first()).toBeVisible();
    await expect(page.getByText("Journée IA et santé")).toBeHidden();

    await past.click();
    await expect(page).toHaveURL("/fr/evenements?periode=passes");
    await expect(past).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { name: "Journée IA et santé" })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL("/fr/evenements");
    await expect(upcoming).toHaveAttribute("aria-current", "page");
  });

  test("les onglets et les fiches sont atteignables au clavier", async ({ page }) => {
    await gotoHydrated(page, "/fr/evenements");
    const past = page.getByRole("link", { name: /^Passés/ });

    await past.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/fr/evenements?periode=passes");

    const row = page.getByRole("link", { name: /Journée IA et santé/ });
    await row.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/fr/evenements/journee-ia-sante");
  });

  test("une page au-delà de la dernière n'existe pas", async ({ page }) => {
    await page.goto("/fr/evenements?periode=passes&page=9");

    await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
  });
});

test.describe("fiche événement", () => {
  test("propose l'inscription chez l'organisateur, dans un nouvel onglet", async ({ page }) => {
    await page.goto("/fr/evenements/atelier-prompting");

    const panel = page.getByRole("region", { name: "En pratique" });
    const register = panel.getByRole("link", { name: "S'inscrire (nouvel onglet)" });
    await expect(register).toHaveAttribute("target", "_blank");
    await expect(register).toHaveAttribute("href", /^https:\/\//);
    await expect(page.getByRole("region", { name: "Prochains rendez-vous" })).toBeVisible();
  });

  test("propose le formulaire d'inscription du site", async ({ page }) => {
    await page.goto("/fr/evenements/webinaire-ia-generative");

    const panel = page.getByRole("region", { name: "En pratique" });
    await expect(panel.getByRole("link", { name: "S'inscrire" })).toHaveAttribute(
      "href",
      "#inscription",
    );
    await expect(page.getByRole("button", { name: "Confirmer mon inscription" })).toBeVisible();
  });

  test("indique qu'un événement passé est terminé", async ({ page }) => {
    await page.goto("/fr/evenements/journee-ia-sante");

    await expect(page.getByText("Cet événement a déjà eu lieu.")).toBeVisible();
    await expect(page.getByRole("link", { name: "S'inscrire (nouvel onglet)" })).toHaveCount(0);
  });

  test("publie les données structurées de l'événement", async ({ page }) => {
    await page.goto("/fr/evenements/atelier-prompting");

    const json = await page.locator("script[type='application/ld+json']").textContent();
    expect(JSON.parse(json ?? "")).toMatchObject({
      "@type": "Event",
      name: "Bien formuler ses demandes à un assistant IA",
      url: "http://localhost:3000/fr/evenements/atelier-prompting",
    });
  });

  test("un slug inconnu mène à la page introuvable", async ({ page }) => {
    await page.goto("/fr/evenements/inexistant");

    await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
  });
});

test.describe("fiche événement sur mobile", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("montre les informations pratiques avant la présentation", async ({ page }) => {
    await page.goto("/fr/evenements/atelier-prompting");

    const panel = page.getByRole("heading", { name: "En pratique" });
    const presentation = page.getByRole("heading", { name: "Présentation" });
    const panelBox = await panel.boundingBox();
    const presentationBox = await presentation.boundingBox();
    expect(panelBox?.y).toBeLessThan(presentationBox?.y ?? 0);
  });
});

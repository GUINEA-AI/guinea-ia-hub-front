import type { Page } from "@playwright/test";

export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Ouvre la page avec le thème déjà mémorisé, comme après un choix de l'utilisateur. */
export async function gotoWithTheme(page: Page, path: string, theme: Theme) {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto(path);
}

/** Ouvre la page et attend l'hydratation : avant, les boutons (menu, thème) ne réagissent pas. */
export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
}

export const PUBLIC_PAGES = [
  { path: "/fr", title: "Apprendre l'intelligence artificielle ensemble, en Guinée." },
  { path: "/fr/a-propos", title: "À propos" },
  { path: "/fr/evenements", title: "Événements" },
  { path: "/fr/evenements?periode=passes", title: "Événements" },
  {
    path: "/fr/evenements/atelier-prompting",
    title: "Bien formuler ses demandes à un assistant IA",
  },
  { path: "/fr/actualites", title: "Actualités" },
  { path: "/fr/rejoindre", title: "Devenir membre" },
  { path: "/fr/contact", title: "Contact" },
  { path: "/fr/contact?demande=partenariat", title: "Contact" },
  { path: "/fr/actualites?categorie=partenariats", title: "Actualités" },
  {
    path: "/fr/actualites/hackathon-annonce",
    title: "Notre premier hackathon portera sur l'agriculture",
  },
] as const;

/** Pages du back-office accessibles sans session. */
export const ADMIN_PUBLIC_PAGES = [{ path: "/fr/admin/connexion", title: "Connexion" }] as const;

import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "@/core/api/client";
import { isMockMode } from "@/core/api/source";
import { mockAboutPage } from "./mock";
import { aboutPageSchema, type AboutPage } from "./schema";

export const ABOUT_CACHE_TAG = "about";
/** Chiffres clés (affichés sur l'accueil, avec P12), vidés par le back-office. */
export const KEY_FIGURES_CACHE_TAG = "key-figures";

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

/** Page À propos : sections et équipe, chacune dans l'ordre choisi dans le back-office. */
export async function getAboutPage(): Promise<AboutPage> {
  "use cache";
  cacheLife("hours");
  cacheTag(ABOUT_CACHE_TAG);
  const page = isMockMode("about") ? mockAboutPage : await apiGet("/v1/about", aboutPageSchema);
  return { sections: page.sections.toSorted(byPosition), team: page.team.toSorted(byPosition) };
}

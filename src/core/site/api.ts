// Paramètres du site : données transverses, lues par l'habillage (pied de page) et par plusieurs pages.
import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "@/core/api/client";
import { isMockMode } from "@/core/api/source";
import { mockSiteSettings } from "./mock";
import { siteSettingsSchema, type SiteSettings } from "./schema";

export const SITE_CACHE_TAG = "site-settings";

/** Paramètres du site, mis en cache. Lève une ApiError si l'API échoue (l'erreur n'est pas mise en cache). */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(SITE_CACHE_TAG);
  if (isMockMode("site")) return mockSiteSettings;
  return apiGet("/v1/site/settings", siteSettingsSchema);
}

/**
 * Paramètres pour le pied de page et les coordonnées : jamais d'erreur. Si l'API échoue, les valeurs
 * par défaut s'affichent et l'erreur est journalisée, plutôt qu'un pied de page vide sur tout le site.
 */
export async function loadSiteSettings(): Promise<SiteSettings> {
  try {
    return await getSiteSettings();
  } catch (error) {
    console.error(error);
    return mockSiteSettings;
  }
}

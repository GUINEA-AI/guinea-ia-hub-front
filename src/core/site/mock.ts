import type { SiteSettings } from "./schema";

/**
 * Paramètres simulés, et valeurs de repli quand l'API ne répond pas : le pied de page doit toujours
 * s'afficher. Les champs vides sont complétés par les textes du site (`Footer.about`) au rendu.
 */
export const mockSiteSettings: SiteSettings = {
  slogan: "Guinea AI",
  shortPresentation: "",
  contactEmail: "contact@guinea-ia.org",
  contactPhone: null,
  address: "Conakry, Guinée",
  socialLinks: {},
};

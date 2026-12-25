import { z } from "zod";

// Contrat du backend (guinee-ia-back/app/schemas/site/site.py) : SiteSettingsOut.

const optionalLink = z.string().min(1).nullable().catch(null);

/** Liens des réseaux sociaux saisis dans le back-office ; `null` quand un réseau n'est pas renseigné. */
export const socialLinksSchema = z.object({
  facebook: optionalLink.optional(),
  linkedin: optionalLink.optional(),
  whatsapp: optionalLink.optional(),
  x: optionalLink.optional(),
  youtube: optionalLink.optional(),
});
export type SocialLinks = z.output<typeof socialLinksSchema>;

/** Paramètres affichés partout : `GET /api/v1/site/settings`. */
export const siteSettingsSchema = z.object({
  slogan: z.string(),
  shortPresentation: z.string(),
  contactEmail: z.string(),
  contactPhone: z.string().nullable(),
  address: z.string().nullable(),
  socialLinks: socialLinksSchema.default({}),
});
export type SiteSettings = z.output<typeof siteSettingsSchema>;

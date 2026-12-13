import type { Messages } from "next-intl";
import { z } from "zod";
import { mediaUrlSchema } from "@/core/api/types";
import { aboutSectionKeySchema } from "../schema";
import type { siteSettingsSchema } from "@/core/site/schema";

// Back-office À propos et site (palier P06, permission `site:manage`) : paramètres, sections À propos, équipe
// et chiffres clés. Contrats : guinee-ia-back/app/schemas/site/. Les formulaires gardent des chaînes
// (une case vide vaut ""), converties ici au format de l'API.

export type SiteErrorKey =
  keyof Messages["Admin"]["site"]["errors"] | keyof Messages["Admin"]["form"]["errors"];

const issue = (message: SiteErrorKey) => ({ message });
/** Texte obligatoire : vide → « obligatoire », trop court ou trop long → message de la ressource. */
const text = (min: number, max: number, key: SiteErrorKey) => {
  const filled = z.string().trim().min(1, issue("required"));
  return (min > 1 ? filled.min(min, issue(key)) : filled).max(max, issue(key));
};
/** Texte facultatif : vide → `null` pour l'API. */
const optionalText = (max: number, key: SiteErrorKey) =>
  z
    .string()
    .trim()
    .max(max, issue(key))
    .transform((value) => value || null);

// Même règle que `ImageUrl` du backend : image téléversée (/media/…) ou adresse http(s).
const IMAGE_URL = /^(https?:\/\/[^\s"'<>()\\]+|\/media\/[^\s"'<>()\\]+)$/;
const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || z.url({ protocol: /^https?$/ }).safeParse(value).success,
    issue("urlInvalid"),
  )
  .transform((value) => value || null);
const optionalImage = z
  .string()
  .trim()
  .max(500, issue("imageUrl"))
  .refine((value) => value === "" || IMAGE_URL.test(value), issue("imageUrl"))
  .transform((value) => value || null);
const position = z.coerce.number().int(issue("positionInvalid")).min(0, issue("positionInvalid"));

// ── Paramètres du site ──────────────────────────────────────────────────────────────────────────

export const SOCIAL_NETWORKS = ["facebook", "linkedin", "whatsapp", "x", "youtube"] as const;

export const settingsInputSchema = z.object({
  slogan: text(1, 160, "sloganLength"),
  shortPresentation: z.string().trim().max(600, issue("presentationLength")),
  contactEmail: z
    .string()
    .trim()
    .pipe(z.email(issue("emailInvalid"))),
  contactPhone: optionalText(32, "phoneLength"),
  address: optionalText(200, "addressLength"),
  socialLinks: z.object(
    Object.fromEntries(SOCIAL_NETWORKS.map((key) => [key, optionalUrl])) as Record<
      (typeof SOCIAL_NETWORKS)[number],
      typeof optionalUrl
    >,
  ),
});
export type SettingsFormValues = z.input<typeof settingsInputSchema>;
export type SettingsInput = z.output<typeof settingsInputSchema>;

export function toSettingsFormValues(
  settings: z.output<typeof siteSettingsSchema>,
): SettingsFormValues {
  return {
    slogan: settings.slogan,
    shortPresentation: settings.shortPresentation,
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone ?? "",
    address: settings.address ?? "",
    socialLinks: Object.fromEntries(
      SOCIAL_NETWORKS.map((key) => [key, settings.socialLinks[key] ?? ""]),
    ) as SettingsFormValues["socialLinks"],
  };
}

// ── Sections À propos ───────────────────────────────────────────────────────────────────────────

export const aboutSectionInputSchema = z.object({
  key: aboutSectionKeySchema,
  title: text(2, 120, "titleLength"),
  content: z.string().max(20_000, issue("contentLength")),
});
export type AboutSectionFormValues = z.input<typeof aboutSectionInputSchema>;

// ── Équipe ──────────────────────────────────────────────────────────────────────────────────────

/** Membre vu par le back-office : `GET /api/v1/admin/team`. */
export const teamMemberAdminSchema = z.object({
  id: z.string().min(1),
  fullName: z.string(),
  positionTitle: z.string(),
  team: z.string().nullable(),
  photoUrl: z.string().nullable(),
  shortBio: z.string().nullable(),
  linkedinUrl: z.string().nullable(),
  position: z.number().int(),
  isVisible: z.boolean(),
});
export type TeamMemberAdmin = z.output<typeof teamMemberAdminSchema>;

export const teamMemberInputSchema = z.object({
  fullName: text(2, 150, "nameLength"),
  positionTitle: text(2, 150, "positionTitleLength"),
  team: optionalText(100, "teamLength"),
  photoUrl: optionalImage,
  shortBio: optionalText(500, "bioLength"),
  linkedinUrl: optionalUrl,
  position,
  isVisible: z.boolean(),
});
export type TeamMemberFormValues = z.input<typeof teamMemberInputSchema>;
export type TeamMemberInput = z.output<typeof teamMemberInputSchema>;

export function toTeamMemberFormValues(
  member?: TeamMemberAdmin,
  nextPosition = 0,
): TeamMemberFormValues {
  return {
    fullName: member?.fullName ?? "",
    positionTitle: member?.positionTitle ?? "",
    team: member?.team ?? "",
    photoUrl: member?.photoUrl ?? "",
    shortBio: member?.shortBio ?? "",
    linkedinUrl: member?.linkedinUrl ?? "",
    position: member?.position ?? nextPosition,
    isVisible: member?.isVisible ?? true,
  };
}

/** Aperçu d'une photo : adresse absolue, ou rien si elle n'est pas (encore) valide. */
export function imagePreviewUrl(url: string): string | undefined {
  const value = url.trim();
  return IMAGE_URL.test(value) ? mediaUrlSchema.safeParse(value).data : undefined;
}

// ── Chiffres clés ───────────────────────────────────────────────────────────────────────────────

/** Chiffre clé de l'accueil : `GET /api/v1/admin/key-figures`. */
export const keyFigureSchema = z.object({
  id: z.number().int(),
  label: z.string(),
  value: z.string(),
  position: z.number().int(),
});
export type KeyFigure = z.output<typeof keyFigureSchema>;

export const keyFigureInputSchema = z.object({
  label: text(2, 80, "labelLength"),
  value: text(1, 20, "valueLength"),
  position,
});
export type KeyFigureFormValues = z.input<typeof keyFigureInputSchema>;
export type KeyFigureInput = z.output<typeof keyFigureInputSchema>;

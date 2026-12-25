import type { Messages } from "next-intl";
import { z } from "zod";
import { mediaUrlSchema } from "@/core/api/types";

// Contrat du backend (guinee-ia-back/app/schemas/content/media.py) : `POST /admin/media` reçoit une
// image en multipart (champ « file ») et renvoie son adresse, à enregistrer telle quelle dans
// `coverImageUrl`, `photoUrl`…

/** Image enregistrée : l'adresse par défaut (taille moyenne) et ses variantes WebP. */
export const mediaSchema = z.object({
  url: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  variants: z.object({ small: z.string(), medium: z.string(), large: z.string() }),
});
export type Media = z.output<typeof mediaSchema>;

/** Types acceptés par le backend (`ALLOWED_TYPES`), pour l'attribut `accept` et la vérification. */
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** `MEDIA_MAX_UPLOAD_MB` du backend. */
export const MAX_IMAGE_MB = 8;
const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;

export type ImageErrorKey = keyof Messages["Admin"]["media"]["errors"];

/**
 * Vérifie le fichier avant l'envoi, pour répondre tout de suite. Le backend reste juge : il ouvre
 * l'image pour s'assurer de son type réel.
 */
export function checkImage(file: unknown): ImageErrorKey | null {
  if (!(file instanceof File) || file.size === 0) return "missing";
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > MAX_IMAGE_BYTES) return "size";
  return null;
}

// Même règle que `ImageUrl` du backend : image téléversée (/media/…) ou adresse http(s).
const IMAGE_URL = /^(https?:\/\/[^\s"'<>()\\]+|\/media\/[^\s"'<>()\\]+)$/;
const MAX_IMAGE_URL = 500;

/** L'adresse d'image est acceptée par l'API. */
export function isImageUrl(url: string): boolean {
  return url.length <= MAX_IMAGE_URL && IMAGE_URL.test(url);
}

/** Aperçu d'une image saisie : adresse absolue, ou rien si elle n'est pas (encore) valide. */
export function imagePreviewUrl(url: string): string | undefined {
  const value = url.trim();
  return isImageUrl(value) ? mediaUrlSchema.safeParse(value).data : undefined;
}

/**
 * Champ « adresse de l'image » d'un formulaire : vide → `null` pour l'API. Le message d'erreur,
 * `imageUrl`, est commun (`Admin.form.errors`).
 */
export const optionalImageUrlSchema = z
  .string()
  .trim()
  .refine((url) => url === "" || isImageUrl(url), "imageUrl")
  .transform((url) => url || null);

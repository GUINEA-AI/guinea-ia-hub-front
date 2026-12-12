import type { Messages } from "next-intl";
import { z } from "zod";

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

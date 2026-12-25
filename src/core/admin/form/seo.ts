import { z } from "zod";

/** Longueurs maximales du référencement (`meta_title`, `meta_description` du backend). */
export const SEO_LENGTHS = { metaTitle: 70, metaDescription: 170 } as const;

const optional = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

/** Champs de référencement d'un contenu, à étaler dans son schéma de formulaire. */
export const seoInputShape = {
  metaTitle: optional(SEO_LENGTHS.metaTitle, "metaTitleLength"),
  metaDescription: optional(SEO_LENGTHS.metaDescription, "metaDescriptionLength"),
};

/** Valeurs du formulaire : celles du contenu, ou vides. */
export function toSeoFormValues(
  content?: Readonly<{ metaTitle: string | null; metaDescription: string | null }>,
) {
  return { metaTitle: content?.metaTitle ?? "", metaDescription: content?.metaDescription ?? "" };
}

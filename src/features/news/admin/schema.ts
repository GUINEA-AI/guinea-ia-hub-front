import type { Messages } from "next-intl";
import { z } from "zod";
import { isBlankHtml } from "@/components/common/rich-text";
import { seoInputShape, toSeoFormValues } from "@/core/admin/form/seo";
import { optionalImageUrlSchema } from "@/core/media/schema";
import type { ArticleAdmin } from "../schema";

// Formulaire du back-office (guinee-ia-back/app/schemas/content/news.py) : ArticleCreate et
// ArticleUpdate. Les erreurs par champ du backend portent les mêmes noms que les champs.

/** Clé d'un message d'erreur : sous `Admin.news.errors`, ou commun (`Admin.form.errors`). */
export type ArticleErrorKey =
  keyof Messages["Admin"]["news"]["errors"] | keyof Messages["Admin"]["form"]["errors"];

export const DEFAULT_AUTHOR = "Équipe Guinea IA";
/** Longueur maximale affichée par le compteur de l'accroche. */
export const MAX_EXCERPT = 300;

const text = (min: number, max: number, message: ArticleErrorKey) =>
  z.string().trim().min(1, "required").min(min, message).max(max, message);

/**
 * Formulaire d'un article. En entrée, les valeurs des champs (chaînes, la catégorie comprise) ; en
 * sortie, le corps de `POST` et `PATCH /admin/news` (`categoryId` entier, `null` pour un champ vide).
 */
export const articleInputSchema = z.object({
  title: text(3, 180, "titleLength"),
  excerpt: z
    .string()
    .trim()
    .max(MAX_EXCERPT, "excerptLength")
    .transform((value) => value || null),
  categoryId: z
    .string()
    .regex(/^[1-9]\d{0,9}$/, "required")
    .transform(Number),
  authorName: text(2, 120, "authorLength"),
  isFeatured: z.boolean(),
  // Le contenu est du HTML : l'éditeur laisse « <p></p> » quand il est vide.
  content: z
    .string()
    .max(100_000, "contentLength")
    .refine((html) => !isBlankHtml(html), "required"),
  coverImageUrl: optionalImageUrlSchema,
  ...seoInputShape,
});

/** Valeurs des champs du formulaire. */
export type ArticleFormValues = z.input<typeof articleInputSchema>;
/** Corps envoyé à l'API. */
export type ArticleInput = z.output<typeof articleInputSchema>;

/** Valeurs du formulaire : vides pour un nouvel article, celles de l'article sinon. */
export function toArticleFormValues(article?: ArticleAdmin): ArticleFormValues {
  return {
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    categoryId: article ? String(article.category.id) : "",
    authorName: article?.authorName ?? DEFAULT_AUTHOR,
    isFeatured: article?.isFeatured ?? false,
    content: article?.content ?? "",
    coverImageUrl: article?.coverImageUrl ?? "",
    ...toSeoFormValues(article),
  };
}

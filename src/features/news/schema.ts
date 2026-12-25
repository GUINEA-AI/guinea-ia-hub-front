import { z } from "zod";
import { contentStatusSchema, isoDateTimeSchema, mediaUrlSchema } from "@/core/api/types";

// Contrat du backend (guinee-ia-back/app/schemas/content/news.py).

/** Catégorie : `GET /api/v1/news/categories`. Liste gérée par le backend. */
export const newsCategorySchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  slug: z.string().min(1),
});
export type NewsCategory = z.output<typeof newsCategorySchema>;

/** Élément des listes : `GET /api/v1/news` (`ArticleCard`). */
export const newsSummarySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().nullable(),
  coverImageUrl: mediaUrlSchema.nullable(),
  category: newsCategorySchema,
  authorName: z.string().min(1),
  /** Toujours renseignée pour un article publié ; `null` pour un brouillon jamais publié. */
  publishedAt: isoDateTimeSchema.nullable(),
  isFeatured: z.boolean(),
});
export type NewsSummary = z.output<typeof newsSummarySchema>;

/** Article complet : `GET /api/v1/news/{slug}` (`ArticleDetail`). `content` est du HTML nettoyé. */
export const newsSchema = newsSummarySchema.extend({
  content: z.string(),
  metaTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
  related: z.array(newsSummarySchema),
});
export type News = z.output<typeof newsSchema>;

/** Article du back-office : `GET /api/v1/admin/news/{id}` (`ArticleAdminOut`). */
export const articleAdminSchema = newsSummarySchema.extend({
  content: z.string(),
  status: contentStatusSchema,
  metaTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type ArticleAdmin = z.output<typeof articleAdminSchema>;
export type ArticleAdminPayload = z.input<typeof articleAdminSchema>;

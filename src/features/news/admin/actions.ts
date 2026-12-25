"use server";

import { updateTag } from "next/cache";
import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import { changeContentStatus } from "@/core/admin/content/status-action";
import type { StatusAction } from "@/core/admin/content/status";
import { pickChanges } from "@/core/admin/form/changes";
import type { FormSubmission } from "@/core/admin/form/admin-form";
import { formAction } from "@/core/admin/form/form-action";
import { adminAction, type ActionState } from "@/core/auth/admin-action";
import { redirect } from "@/i18n/navigation";
import { NEWS_CACHE_TAG } from "../api";
import { changeArticleStatus, createArticle, deleteArticle, updateArticle } from "./api";
import { articleInputSchema, type ArticleFormValues } from "./schema";

// Une Server Action par opération, chacune point d'entrée public : session, permission et
// formulaire sont revérifiés (`formAction`, `adminAction`).

const ERRORS_NAMESPACE = "Admin.news.errors";

/** Crée l'article en brouillon, puis ouvre sa page. */
export async function createArticleAction(
  locale: string,
  values: ArticleFormValues,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "news:write",
    schema: articleInputSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      const article = await createArticle(input);
      updateTag(NEWS_CACHE_TAG);
      return redirect({ href: adminRoutes.article(article.id), locale: context.locale });
    },
  });
}

/** Enregistre les champs modifiés (`dirty` : leurs noms, d'après `dirtyFields`). */
export async function updateArticleAction(
  locale: string,
  id: string,
  { values, dirty }: FormSubmission<ArticleFormValues>,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "news:write",
    schema: articleInputSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
      const changes = pickChanges(input, dirty);
      if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
      await updateArticle(id, changes);
      updateTag(NEWS_CACHE_TAG);
      return { ok: true, message: t("saved") };
    },
  });
}

/** Publie, dépublie, archive ou remet en brouillon. */
export async function changeArticleStatusAction(
  locale: string,
  id: string,
  action: StatusAction,
): Promise<ActionState> {
  return changeContentStatus({
    locale,
    permission: "news:publish",
    kind: "article",
    action,
    run: (valid) => changeArticleStatus(id, valid),
    cacheTag: NEWS_CACHE_TAG,
  });
}

/** Supprime un brouillon jamais publié, puis revient à la liste. */
export async function deleteArticleAction(locale: string, id: string): Promise<ActionState> {
  return adminAction(locale, "news:write", async (context) => {
    await deleteArticle(id);
    updateTag(NEWS_CACHE_TAG);
    return redirect({ href: adminRoutes.news, locale: context.locale });
  });
}

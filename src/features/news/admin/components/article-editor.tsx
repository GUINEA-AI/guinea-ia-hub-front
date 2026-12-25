"use client";

import { useLocale, useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentEditor } from "@/core/admin/content/content-editor";
import type { ArticleAdmin, NewsCategory } from "../../schema";
import { changeArticleStatusAction, deleteArticleAction } from "../actions";
import { ArticleForm } from "./article-form";

type ArticleEditorProps = {
  /** L'article modifié ; absent sur la page « Nouvel article ». */
  article?: ArticleAdmin;
  categories: readonly NewsCategory[];
  canWrite: boolean;
  canPublish: boolean;
  /** `media:upload` : envoi de l'image de couverture depuis l'appareil. */
  canUpload?: boolean;
};

/** Page d'un article du back-office, nouveau ou existant. */
export function ArticleEditor({
  article,
  categories,
  canWrite,
  canPublish,
  canUpload = false,
}: Readonly<ArticleEditorProps>) {
  const t = useTranslations("Admin.news.editor");
  const locale = useLocale();
  const id = article?.id ?? "";

  return (
    <ContentEditor
      kind="article"
      item={article}
      publicHref={`/actualites/${article?.slug}`}
      back={{ href: adminRoutes.news, label: t("back") }}
      newTitle={t("newTitle")}
      newDescription={t("newDescription")}
      canWrite={canWrite}
      canPublish={canPublish}
      onChange={(action) => changeArticleStatusAction(locale, id, action)}
      onDelete={() => deleteArticleAction(locale, id)}
    >
      {(onResult) => (
        <ArticleForm
          article={article}
          categories={categories}
          readOnly={!canWrite}
          canUpload={canUpload}
          onResult={onResult}
        />
      )}
    </ContentEditor>
  );
}

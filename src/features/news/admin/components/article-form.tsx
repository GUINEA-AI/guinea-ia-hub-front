"use client";

import { useLocale, useTranslations } from "next-intl";
import { AdminForm } from "@/core/admin/form/admin-form";
import { ChoiceField } from "@/core/form/choice-field";
import { CoverAndSeoBlocks } from "@/core/admin/form/content-blocks";
import { CheckboxField, FormBlock, TextArea, TextInput, TWO_COLUMNS } from "@/core/form/fields";
import { RichTextField } from "@/core/admin/form/rich-text-field";
import type { ActionState } from "@/core/auth/admin-action";
import type { ArticleAdmin, NewsCategory } from "../../schema";
import { createArticleAction, updateArticleAction } from "../actions";
import {
  articleInputSchema,
  MAX_EXCERPT,
  toArticleFormValues,
  type ArticleFormValues,
} from "../schema";

type ArticleFormProps = {
  /** L'article modifié ; absent, le formulaire en crée un nouveau. */
  article?: ArticleAdmin;
  categories: readonly NewsCategory[];
  /** Sans `news:write` : champs désactivés et pas de bouton Enregistrer. */
  readOnly?: boolean;
  /** `media:upload` : bouton « Choisir une image » pour la couverture. */
  canUpload?: boolean;
  onResult: (state: ActionState) => void;
};

/** Formulaire d'un article, pour la création comme pour la modification. */
export function ArticleForm({
  article,
  categories,
  readOnly = false,
  canUpload = false,
  onResult,
}: Readonly<ArticleFormProps>) {
  const t = useTranslations("Admin.news.form");
  const locale = useLocale();

  return (
    <AdminForm<ArticleFormValues>
      schema={articleInputSchema}
      defaultValues={toArticleFormValues(article)}
      errorsNamespace="Admin.news.errors"
      onResult={onResult}
      readOnly={readOnly}
      submitLabel={article ? undefined : { idle: t("create"), pending: t("creating") }}
      // La création redirige vers la page de l'article : il n'y a alors pas de résultat.
      onSubmit={(submission) =>
        article
          ? updateArticleAction(locale, article.id, submission)
          : createArticleAction(locale, submission.values)
      }
    >
      <FormBlock legend={t("sections.info")} disabled={readOnly}>
        <TextInput name="title" label={t("title")} required />
        <TextArea name="excerpt" label={t("excerpt")} help={t("excerptHelp")} max={MAX_EXCERPT} />
        <div className={TWO_COLUMNS}>
          <ChoiceField
            name="categoryId"
            label={t("category")}
            placeholder={t("categoryPlaceholder")}
            options={categories.map((category) => ({
              value: String(category.id),
              label: category.name,
            }))}
            disabled={readOnly}
          />
          <TextInput
            name="authorName"
            label={t("authorName")}
            help={t("authorNameHelp")}
            required
          />
        </div>
        <CheckboxField name="isFeatured" label={t("isFeatured")} help={t("isFeaturedHelp")} />
      </FormBlock>
      <FormBlock legend={t("sections.content")} disabled={readOnly}>
        <RichTextField name="content" label={t("content")} readOnly={readOnly} required />
      </FormBlock>
      <CoverAndSeoBlocks
        readOnly={readOnly}
        canUpload={canUpload}
        helpNamespace="Admin.news.form"
      />
    </AdminForm>
  );
}

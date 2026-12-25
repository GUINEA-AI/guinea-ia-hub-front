"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { AdminFeedback } from "@/core/admin/admin-page";
import { DeleteButton } from "@/core/admin/delete-button";
import { AdminForm } from "@/core/admin/form/admin-form";
import { TextInput } from "@/core/admin/form/fields";
import type { ActionState } from "@/core/auth/admin-action";
import { deleteKeyFigureAction, saveKeyFigureAction } from "../actions";
import { keyFigureInputSchema, type KeyFigure, type KeyFigureFormValues } from "../schema";

const ROW = "grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_6rem]";

/** Les trois champs d'un chiffre, avec des identifiants propres à la ligne. */
function FigureFields({ prefix }: Readonly<{ prefix: string }>) {
  const t = useTranslations("Admin.site.keyFigures");
  return (
    <div className={ROW}>
      <TextInput name="label" id={`${prefix}-label`} label={t("label")} required />
      <TextInput name="value" id={`${prefix}-value`} label={t("value")} required />
      <TextInput
        name="position"
        id={`${prefix}-position`}
        type="number"
        min={0}
        label={t("position")}
      />
    </div>
  );
}

function FigureForm({
  figure,
  index,
  onResult,
}: Readonly<{ figure: KeyFigure; index: number; onResult: (state: ActionState) => void }>) {
  const t = useTranslations("Admin.site.keyFigures");
  const locale = useLocale();
  const headingId = `figure-${figure.id}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 border-t pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="font-bold">
          {t("figure", { index: index + 1 })}
        </h2>
        <DeleteButton
          compact
          label={t("delete")}
          confirmTitle={t("deleteTitle")}
          confirmDescription={t("deleteDescription")}
          onDelete={() => deleteKeyFigureAction(locale, figure.id)}
          onResult={onResult}
        />
      </div>
      <AdminForm<KeyFigureFormValues>
        compact
        schema={keyFigureInputSchema}
        defaultValues={{ label: figure.label, value: figure.value, position: figure.position }}
        errorsNamespace="Admin.site.errors"
        onResult={onResult}
        onSubmit={({ values }) => saveKeyFigureAction(locale, figure.id, { values })}
      >
        <FigureFields prefix={headingId} />
      </AdminForm>
    </section>
  );
}

/** Chiffres clés de l'accueil : une ligne modifiable par chiffre, et un formulaire d'ajout. */
export function KeyFiguresEditor({ figures }: Readonly<{ figures: readonly KeyFigure[] }>) {
  const t = useTranslations("Admin.site.keyFigures");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});
  // Change après chaque ajout réussi : le formulaire d'ajout repart vide.
  const [addKey, setAddKey] = useState(0);
  const nextPosition = figures.length === 0 ? 0 : Math.max(...figures.map((f) => f.position)) + 1;

  return (
    <div className="flex max-w-[820px] flex-col gap-6">
      <AdminFeedback state={feedback} />
      {figures.length === 0 && <p className="text-muted-foreground">{t("empty")}</p>}
      {figures.map((figure, index) => (
        <FigureForm key={figure.id} figure={figure} index={index} onResult={setFeedback} />
      ))}
      <section
        aria-labelledby="figure-new"
        className="bg-card flex flex-col gap-3 rounded-lg border p-5"
      >
        <h2 id="figure-new" className="font-bold">
          {t("addTitle")}
        </h2>
        <AdminForm<KeyFigureFormValues>
          key={addKey}
          compact
          schema={keyFigureInputSchema}
          defaultValues={{ label: "", value: "", position: nextPosition }}
          errorsNamespace="Admin.site.errors"
          submitLabel={{ idle: t("add"), pending: t("adding") }}
          onResult={(result) => {
            setFeedback(result);
            if (result.ok) setAddKey((key) => key + 1);
          }}
          onSubmit={({ values }) => saveKeyFigureAction(locale, null, { values })}
        >
          <FigureFields prefix="figure-new" />
        </AdminForm>
      </section>
    </div>
  );
}

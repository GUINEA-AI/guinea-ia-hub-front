"use client";

import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFieldArray, useFormContext, useFormState } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { MAX_SPEAKERS, type EventFormValues } from "../schema";
import { CONTROL_CLASS, FormField, useErrorMessage } from "@/core/admin/form/form-field";

const ICON_BUTTON =
  "text-muted-foreground hover:text-foreground hover:bg-secondary focus-visible:ring-ring/50 inline-flex size-9 items-center justify-center rounded-md outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-40";

function IconButton({
  icon: Icon,
  label,
  onClick,
  disabled,
}: Readonly<{ icon: LucideIcon; label: string; onClick: () => void; disabled?: boolean }>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={ICON_BUTTON}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}

/** Les intervenants, dans l'ordre d'affichage de la fiche : ajouter, retirer, monter, descendre. */
export function SpeakersField({ readOnly = false }: Readonly<{ readOnly?: boolean }>) {
  const t = useTranslations("Admin.events.form");
  const { control, register } = useFormContext<EventFormValues>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "speakers" });
  const { errors } = useFormState({ control, name: "speakers" });
  const errorMessage = useErrorMessage();
  // Erreur sur la liste elle-même (30 au plus), distincte des erreurs de chaque intervenant.
  const listError = errorMessage(errors.speakers?.root ?? errors.speakers);

  return (
    <div className="flex flex-col gap-4">
      {fields.length === 0 && <p className="text-muted-foreground text-sm">{t("noSpeakers")}</p>}
      <ol className="flex flex-col gap-4">
        {fields.map((field, index) => {
          const position = { index: index + 1 };
          return (
            <li key={field.id}>
              <fieldset className="grid gap-3 border-l-2 pl-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                <legend className="sr-only">{t("speakerLegend", position)}</legend>
                <FormField name={`speakers.${index}.name`} label={t("speakerName")} required>
                  {(props) => (
                    <Input
                      {...props}
                      {...register(`speakers.${index}.name`)}
                      autoComplete="off"
                      className={CONTROL_CLASS}
                    />
                  )}
                </FormField>
                <FormField name={`speakers.${index}.role`} label={t("speakerRole")}>
                  {(props) => (
                    <Input
                      {...props}
                      {...register(`speakers.${index}.role`)}
                      autoComplete="off"
                      className={CONTROL_CLASS}
                    />
                  )}
                </FormField>
                {!readOnly && (
                  <div className="flex gap-1 sm:mt-6">
                    <IconButton
                      icon={ArrowUpIcon}
                      label={t("moveUp", position)}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    />
                    <IconButton
                      icon={ArrowDownIcon}
                      label={t("moveDown", position)}
                      disabled={index === fields.length - 1}
                      onClick={() => move(index, index + 1)}
                    />
                    <IconButton
                      icon={Trash2Icon}
                      label={t("removeSpeaker", position)}
                      onClick={() => remove(index)}
                    />
                  </div>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>
      {listError && (
        <p role="alert" className="text-destructive text-sm">
          {listError}
        </p>
      )}
      {!readOnly && (
        <button
          type="button"
          disabled={fields.length >= MAX_SPEAKERS}
          onClick={() => append({ name: "", role: "" }, { shouldFocus: true })}
          className="text-primary inline-flex items-center gap-1.5 self-start text-sm font-semibold underline-offset-4 hover:underline disabled:opacity-50"
        >
          <PlusIcon aria-hidden className="size-4" />
          {t("addSpeaker")}
        </button>
      )}
    </div>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useTransition, type ReactNode } from "react";
import {
  FormProvider,
  useForm,
  type DefaultValues,
  type FieldPath,
  type FieldValues,
  type Resolver,
} from "react-hook-form";
import type { z } from "zod";
import { buttonLinkVariants } from "@/components/common/button-link";
import type { ActionState } from "@/core/auth/admin-action";
import { cn } from "@/lib/utils";
import { FormErrorsContext, SERVER_ERROR } from "./form-field";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";

/** Ce que reçoit l'envoi : les valeurs brutes, et les noms des champs modifiés. */
export type FormSubmission<Values> = { values: Values; dirty: readonly string[] };

type AdminFormProps<Values extends FieldValues> = {
  /** Même schéma que la Server Action, qui revalide les valeurs. */
  schema: z.ZodType;
  defaultValues: DefaultValues<Values>;
  /** Appelle la Server Action. `undefined` quand elle redirige (création). */
  onSubmit: (submission: FormSubmission<Values>) => Promise<ActionState | undefined>;
  /** Espace des messages d'erreur de la ressource, par exemple `Admin.events.errors`. */
  errorsNamespace: string;
  /** Résultat de chaque envoi, pour la région `aria-live` de la page. */
  onResult: (state: ActionState) => void;
  /** Libellés du bouton : « Enregistrer » par défaut, « Créer » pour une création. */
  submitLabel?: { idle: string; pending: string };
  /** Sans la permission d'écrire : champs désactivés (par les blocs) et pas de bouton. */
  readOnly?: boolean;
  /** Formulaire court (une section, un chiffre) : bouton sous les champs, sans barre collante. */
  compact?: boolean;
  children: ReactNode;
};

/**
 * Socle des formulaires du back-office : validation dans le navigateur avec le schéma du serveur,
 * erreurs du serveur affichées sous leur champ, bouton d'envoi, et avertissement avant de quitter
 * une page modifiée. Chaque ressource ne fournit que ses champs et son action.
 */
export function AdminForm<Values extends FieldValues>({
  schema,
  defaultValues,
  onSubmit,
  errorsNamespace,
  onResult,
  submitLabel,
  readOnly = false,
  compact = false,
  children,
}: Readonly<AdminFormProps<Values>>) {
  const t = useTranslations("Admin");
  const [pending, startTransition] = useTransition();
  const form = useForm<Values, unknown, Values>({
    // `raw` : l'envoi reçoit les valeurs des champs, que l'action valide et convertit elle-même.
    resolver: zodResolver(schema as never, undefined, { raw: true }) as unknown as Resolver<
      Values,
      unknown,
      Values
    >,
    defaultValues,
    mode: "onTouched",
  });
  const { isDirty, dirtyFields } = form.formState;

  const showServerErrors = (fieldErrors: NonNullable<ActionState["fieldErrors"]>) => {
    Object.entries(fieldErrors).forEach(([name, message], index) => {
      form.setError(
        name as FieldPath<Values>,
        { type: SERVER_ERROR, message },
        { shouldFocus: index === 0 },
      );
    });
  };

  const submit = form.handleSubmit(
    (values) => {
      const dirty = Object.keys(dirtyFields);
      startTransition(async () => {
        const result = await onSubmit({ values, dirty });
        if (!result) return;
        onResult(result);
        if (result.fieldErrors) showServerErrors(result.fieldErrors);
        else if (result.ok) form.reset(values);
      });
    },
    // Le focus va sur le premier champ en erreur (`shouldFocusError`) ; la région annonce le reste.
    () => onResult({ ok: false, message: t("feedback.invalid") }),
  );

  const label = submitLabel ?? { idle: t("form.save"), pending: t("form.saving") };

  return (
    <FormErrorsContext value={errorsNamespace}>
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          className={cn("flex flex-col", compact ? "gap-5" : "gap-8")}
        >
          {readOnly && !compact && (
            <p className="border-primary border-l-2 pl-3 text-sm">{t("form.readOnly")}</p>
          )}
          {children}
          {!readOnly && (
            <div
              className={cn(
                "flex flex-wrap items-center justify-end gap-4",
                !compact &&
                  "bg-background/95 sticky bottom-0 z-10 -mx-4 border-t px-4 py-3 backdrop-blur",
              )}
            >
              {isDirty && (
                <p className="text-muted-foreground mr-auto text-sm">{t("form.unsaved")}</p>
              )}
              <button
                type="submit"
                disabled={pending}
                className={cn(buttonLinkVariants(), "rounded-lg")}
              >
                {pending ? label.pending : label.idle}
              </button>
            </div>
          )}
        </form>
        {/* Modifications en cours : avertit avant de quitter la page, lien interne compris. */}
        <UnsavedChangesGuard active={isDirty && !readOnly} />
      </FormProvider>
    </FormErrorsContext>
  );
}

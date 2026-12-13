"use client";

import { useTranslations } from "next-intl";
import { createContext, useContext, type ReactNode } from "react";
import { get, useFormState, useWatch, type FieldError as RhfFieldError } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

// Un champ de formulaire du back-office : libellé, aide, compteur et erreur, reliés au contrôle par
// `aria-describedby` et `aria-invalid`. Générique : le nom est un chemin de react-hook-form
// (`title`, `speakers.0.name`), les messages viennent de l'espace de la ressource (`errorsNamespace`).

/** Erreur posée par le serveur (`setError`) : son message est déjà traduit. */
export const SERVER_ERROR = "server";

/** Espace des messages d'erreur de la ressource (`Admin.events.errors`), fourni par `AdminForm`. */
export const FormErrorsContext = createContext<string>("Admin.form.errors");

/**
 * Message d'une erreur. Côté navigateur, `message` est une clé : cherchée dans l'espace de la
 * ressource, puis dans les messages communs (`Admin.form.errors`). Côté serveur, le texte tel quel.
 */
export function useErrorMessage() {
  const t = useTranslations();
  const namespace = useContext(FormErrorsContext);
  return (error: Pick<Partial<RhfFieldError>, "type" | "message"> | undefined) => {
    if (!error?.message) return undefined;
    if (error.type === SERVER_ERROR) return error.message;
    for (const key of [`${namespace}.${error.message}`, `Admin.form.errors.${error.message}`]) {
      if (t.has(key as never)) return t(key as never);
    }
    return t("Admin.form.errors.invalid");
  };
}

/** Lien entre le contrôle et ses textes : à étaler sur l'`input`, le `select` ou le `textarea`. */
export type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

export const CONTROL_CLASS = "bg-card h-10 md:text-sm";

/** Astérisque des champs obligatoires, pour l'œil : la règle est rappelée par l'erreur. */
export function RequiredMark() {
  return (
    <span aria-hidden className="text-destructive -ml-1.5">
      *
    </span>
  );
}

function Counter({ name, max, id }: Readonly<{ name: string; max: number; id: string }>) {
  const t = useTranslations("Admin.form");
  const value: unknown = useWatch({ name });
  const count = typeof value === "string" ? value.length : 0;
  return (
    <p
      id={id}
      className={cn(
        "text-muted-foreground text-right text-xs tabular-nums",
        count > max && "text-destructive font-semibold",
      )}
    >
      {t("counter", { count, max })}
    </p>
  );
}

export type FormFieldProps = {
  name: string;
  label: string;
  help?: string;
  required?: boolean;
  /** Longueur maximale : affiche un compteur. */
  max?: number;
  /** Identifiant du contrôle ; par défaut, le nom du champ. */
  id?: string;
  className?: string;
  children: (control: ControlProps) => ReactNode;
};

export function FormField({
  name,
  label,
  help,
  required = false,
  max,
  id = name.replaceAll(".", "-"),
  className,
  children,
}: Readonly<FormFieldProps>) {
  const { errors } = useFormState({ name, exact: true });
  const errorMessage = useErrorMessage();
  // `errors` suit la forme des valeurs : `speakers.0.name` est rangé dans `errors.speakers[0].name`.
  const message = errorMessage(get(errors, name) as RhfFieldError | undefined);
  const ids = {
    help: help ? `${id}-help` : undefined,
    counter: max ? `${id}-counter` : undefined,
    error: message ? `${id}-error` : undefined,
  };
  const describedBy = [ids.help, ids.counter, ids.error].filter(Boolean).join(" ") || undefined;

  return (
    <Field data-invalid={message ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel id={`${id}-label`} htmlFor={id} className="text-sm font-medium">
        {label}
        {required && <RequiredMark />}
      </FieldLabel>
      {children({
        id,
        "aria-invalid": message ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {help && <FieldDescription id={ids.help}>{help}</FieldDescription>}
      {max && ids.counter && <Counter name={name} max={max} id={ids.counter} />}
      {message && <FieldError id={ids.error}>{message}</FieldError>}
    </Field>
  );
}

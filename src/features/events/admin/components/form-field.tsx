"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  get,
  useFormState,
  useWatch,
  type FieldError as RhfFieldError,
  type FieldPath,
} from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { EventErrorKey, EventFormValues } from "../schema";

// Un champ du formulaire d'un événement : libellé, aide, compteur et erreur, reliés au contrôle par
// `aria-describedby` et `aria-invalid`.

export type EventFieldName = FieldPath<EventFormValues>;

/** Erreur posée par le serveur (`setError`) : son message est déjà traduit. */
export const SERVER_ERROR = "server";

/** Message d'une erreur : clé de `Admin.events.errors` côté navigateur, texte tel quel du serveur. */
export function useErrorMessage() {
  const t = useTranslations("Admin.events.errors");
  return (error: Pick<Partial<RhfFieldError>, "type" | "message"> | undefined) => {
    if (!error?.message) return undefined;
    if (error.type === SERVER_ERROR) return error.message;
    const key = error.message as EventErrorKey;
    return t.has(key) ? t(key) : t("invalid");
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

function Counter({ name, max, id }: Readonly<{ name: EventFieldName; max: number; id: string }>) {
  const t = useTranslations("Admin.events.form");
  const value = useWatch<EventFormValues>({ name });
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

type FormFieldProps = {
  name: EventFieldName;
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
  const { errors } = useFormState<EventFormValues>({ name, exact: true });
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

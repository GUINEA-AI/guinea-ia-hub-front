"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTROL_CLASS, FormField, useErrorMessage, type FormFieldProps } from "./form-field";

// Champs courants des formulaires (site public et back-office), enregistrés auprès du formulaire
// englobant (`react-hook-form`). Une ressource assemble ses blocs avec eux ; un champ particulier
// (intervenants) s'écrit avec `FormField`.

export type FieldProps = Omit<FormFieldProps, "children">;

/** Groupe de champs titré. `disabled` désactive tous ses champs (lecture seule). */
export function FormBlock({
  legend,
  disabled = false,
  children,
}: Readonly<{ legend: string; disabled?: boolean; children: ReactNode }>) {
  return (
    <FieldSet disabled={disabled} className="gap-5 border-t pt-6">
      <FieldLegend className="mb-1 text-lg font-bold">{legend}</FieldLegend>
      {children}
    </FieldSet>
  );
}

export const TWO_COLUMNS = "grid gap-5 sm:grid-cols-2";

/** Un champ texte d'une ligne. */
export function TextInput({
  name,
  type = "text",
  placeholder,
  min,
  ...field
}: Readonly<FieldProps & { type?: string; placeholder?: string; min?: number }>) {
  const { register } = useFormContext();
  return (
    <FormField name={name} {...field}>
      {(props) => (
        <Input
          {...props}
          {...register(name)}
          type={type}
          placeholder={placeholder}
          min={min}
          className={CONTROL_CLASS}
        />
      )}
    </FormField>
  );
}

/** Un texte long, avec compteur quand `max` est donné. */
export function TextArea({ name, rows = 3, ...field }: Readonly<FieldProps & { rows?: number }>) {
  const { register } = useFormContext();
  return (
    <FormField name={name} {...field}>
      {(props) => <Textarea {...props} {...register(name)} rows={rows} className="bg-card" />}
    </FormField>
  );
}

/** Une case à cocher, avec son aide sous le libellé et son erreur (accord obligatoire). */
export function CheckboxField({
  name,
  label,
  help,
}: Readonly<{ name: string; label: string; help?: string }>) {
  const { register } = useFormContext();
  const { errors } = useFormState({ name, exact: true });
  const errorMessage = useErrorMessage();
  const error = errorMessage(errors[name] as { type?: string; message?: string } | undefined);
  const ids = [help && `${name}-help`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className="flex items-start gap-3">
      <input
        id={name}
        type="checkbox"
        aria-describedby={ids || undefined}
        aria-invalid={error ? true : undefined}
        {...register(name)}
        className="accent-primary mt-0.5 size-5 shrink-0"
      />
      <div className="flex flex-col gap-0.5">
        <label htmlFor={name} className="text-sm font-medium">
          {label}
        </label>
        {help && (
          <p id={`${name}-help`} className="text-muted-foreground text-sm">
            {help}
          </p>
        )}
        {error && (
          <p id={`${name}-error`} className="text-destructive text-sm font-medium">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** Adresse e-mail (obligatoire) et téléphone (facultatif), côte à côte. */
export function EmailAndPhoneFields() {
  const t = useTranslations("Forms");
  return (
    <div className={TWO_COLUMNS}>
      <TextInput name="email" type="email" label={t("email")} required />
      <TextInput name="phone" type="tel" label={t("phone")} help={t("phoneHelp")} />
    </div>
  );
}

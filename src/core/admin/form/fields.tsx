"use client";

import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTROL_CLASS, FormField, type FormFieldProps } from "./form-field";
import { RichTextEditor } from "./rich-text-editor";

// Champs courants d'un formulaire du back-office, enregistrés auprès du formulaire englobant
// (`AdminForm`). Une ressource assemble ses blocs avec eux ; un champ particulier (intervenants)
// s'écrit avec `FormField`.

type FieldProps = Omit<FormFieldProps, "children">;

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

/** Une case à cocher, avec son aide sous le libellé. */
export function CheckboxField({
  name,
  label,
  help,
}: Readonly<{ name: string; label: string; help?: string }>) {
  const { register } = useFormContext();
  const helpId = help ? `${name}-help` : undefined;
  return (
    <div className="flex items-start gap-3">
      <input
        id={name}
        type="checkbox"
        aria-describedby={helpId}
        {...register(name)}
        className="accent-primary mt-0.5 size-5 shrink-0"
      />
      <div className="flex flex-col gap-0.5">
        <label htmlFor={name} className="text-sm font-medium">
          {label}
        </label>
        {help && (
          <p id={helpId} className="text-muted-foreground text-sm">
            {help}
          </p>
        )}
      </div>
    </div>
  );
}

/** Texte riche (titres, gras, listes, liens), enregistré en HTML. */
export function RichTextField({
  name,
  readOnly = false,
  ...field
}: Readonly<FieldProps & { readOnly?: boolean }>) {
  const { control } = useFormContext();
  const id = field.id ?? name;
  return (
    <FormField name={name} {...field} id={id}>
      {(props) => (
        <Controller
          control={control}
          name={name}
          render={({ field: control }) => (
            <RichTextEditor
              id={props.id}
              labelledBy={`${id}-label`}
              describedBy={props["aria-describedby"]}
              invalid={props["aria-invalid"]}
              value={control.value}
              onChange={control.onChange}
              onBlur={control.onBlur}
              editable={!readOnly}
              ref={control.ref}
            />
          )}
        />
      )}
    </FormField>
  );
}

"use client";

import { Controller, useFormContext } from "react-hook-form";
import { FormField } from "@/core/form/form-field";
import type { FieldProps } from "@/core/form/fields";
import { RichTextEditor } from "./rich-text-editor";

// À part des autres champs : l'éditeur (Tiptap) ne doit charger que dans le back-office.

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

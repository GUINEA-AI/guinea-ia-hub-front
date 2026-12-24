"use client";

import { Controller, useFormContext } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CONTROL_CLASS, FormField } from "./form-field";

type ChoiceFieldProps = {
  name: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Texte affiché tant qu'aucune option n'est choisie. */
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

/**
 * Liste de choix d'un formulaire du back-office. Une liste native (`<select>`) ouvre un menu dessiné par le système,
 * qu'on ne peut pas styler : on passe par le `Select` de shadcn (Base UI), au clavier comme à la
 * souris, avec le libellé et les erreurs reliés au bouton qui l'ouvre.
 */
export function ChoiceField({
  name,
  label,
  options,
  placeholder,
  disabled = false,
  required = true,
}: Readonly<ChoiceFieldProps>) {
  const { control } = useFormContext();

  return (
    <FormField name={name} label={label} required={required}>
      {(props) => (
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <Select
              items={options}
              value={field.value || null}
              onValueChange={(value) => field.onChange(value ?? "")}
              // Le focus passe dans la liste à l'ouverture : le champ n'est « quitté » qu'à sa
              // fermeture, sinon l'erreur s'afficherait avant même le choix.
              onOpenChange={(open) => {
                if (!open) field.onBlur();
              }}
              disabled={disabled}
            >
              <SelectTrigger
                {...props}
                ref={field.ref}
                className={cn(CONTROL_CLASS, "w-full px-3 text-base data-[size=default]:h-10")}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent
                alignItemWithTrigger={false}
                className="border-line-strong rounded-lg border p-1 shadow-lg ring-0"
              >
                {options.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="data-selected:text-primary min-h-10 px-3 py-2 text-base data-selected:font-semibold md:text-sm"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      )}
    </FormField>
  );
}

/** Options d'une liste dont les libellés sont aussi les valeurs (listes du backend). */
export const labelOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }));

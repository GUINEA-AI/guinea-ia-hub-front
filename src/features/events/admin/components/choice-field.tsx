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
import type { EventFormValues } from "../schema";
import { CONTROL_CLASS, FormField } from "./form-field";

type ChoiceName = "category" | "format" | "registrationMode";

type ChoiceFieldProps = {
  name: ChoiceName;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Texte affiché tant qu'aucune option n'est choisie. */
  placeholder?: string;
  disabled?: boolean;
};

/**
 * Liste de choix du formulaire. Une liste native (`<select>`) ouvre un menu dessiné par le système,
 * qu'on ne peut pas styler : on passe par le `Select` de shadcn (Base UI), au clavier comme à la
 * souris, avec le libellé et les erreurs reliés au bouton qui l'ouvre.
 */
export function ChoiceField({
  name,
  label,
  options,
  placeholder,
  disabled = false,
}: Readonly<ChoiceFieldProps>) {
  const { control } = useFormContext<EventFormValues>();

  return (
    <FormField name={name} label={label} required>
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

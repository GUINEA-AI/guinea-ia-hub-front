"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type DefaultValues,
  type FieldPath,
  type FieldValues,
  type Resolver,
  type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";
import type { FieldErrors } from "@/core/api/client";
import { SERVER_ERROR } from "./form-field";

/**
 * Formulaire validé dans le navigateur avec le schéma de la Server Action. `raw` : l'envoi reçoit les
 * valeurs des champs, que l'action valide et convertit elle-même.
 */
export function useSchemaForm<Values extends FieldValues>(
  schema: z.ZodType,
  defaultValues: DefaultValues<Values>,
): UseFormReturn<Values, unknown, Values> {
  return useForm<Values, unknown, Values>({
    resolver: zodResolver(schema as never, undefined, { raw: true }) as unknown as Resolver<
      Values,
      unknown,
      Values
    >,
    defaultValues,
    mode: "onTouched",
  });
}

/** Affiche les erreurs du serveur sous leur champ ; le focus va sur le premier. */
export function showServerErrors<Values extends FieldValues>(
  form: UseFormReturn<Values, unknown, Values>,
  fieldErrors: FieldErrors | undefined,
) {
  Object.entries(fieldErrors ?? {}).forEach(([name, message], index) => {
    form.setError(
      name as FieldPath<Values>,
      { type: SERVER_ERROR, message },
      { shouldFocus: index === 0 },
    );
  });
}

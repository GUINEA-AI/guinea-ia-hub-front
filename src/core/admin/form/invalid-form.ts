import "server-only";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { z } from "zod";
import type { FieldErrors } from "@/core/api/client";
import type { ActionState } from "@/core/auth/admin-action";

/**
 * Formulaire refusé par la Server Action (le navigateur l'avait pourtant validé) : un message par
 * champ, au format des noms de `react-hook-form` (`speakers.0.name`). Les messages sont cherchés
 * dans l'espace de la ressource, puis dans les messages communs, comme dans le navigateur.
 */
export async function invalidForm(
  error: z.ZodError,
  locale: Locale,
  errorsNamespace: string,
): Promise<ActionState> {
  const t = await getTranslations({ locale });
  const fieldErrors: FieldErrors = {};
  for (const { path, message } of error.issues) {
    const keys = [`${errorsNamespace}.${message}`, `Admin.form.errors.${message}`];
    const key = keys.find((candidate) => t.has(candidate as never));
    fieldErrors[path.join(".")] ??= t((key ?? "Admin.form.errors.invalid") as never);
  }
  return { ok: false, message: t("Admin.feedback.invalid"), fieldErrors };
}

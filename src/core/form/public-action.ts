import "server-only";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { ApiError, apiRequest } from "@/core/api/client";
import { readClientIp } from "@/core/auth/session";
import { toLocale } from "@/i18n/locale";
import type { ActionState } from "./action-state";
import { invalidForm } from "./invalid-form";

const messageSchema = z.object({ message: z.string() });

type PublicFormOptions<Schema extends z.ZodType> = {
  locale: string;
  schema: Schema;
  /** Valeurs envoyées par le navigateur : revalidées ici, l'action est un point d'entrée public. */
  values: unknown;
  errorsNamespace: string;
  /** Endpoint du backend : `/v1/membership-requests`… */
  path: string;
};

/**
 * Corps commun des Server Actions des formulaires publics. L'IP du visiteur part avec la demande :
 * le backend s'en sert pour son quota par heure. Ses refus (doublon 409, quota 429, captcha 400,
 * champs 422) s'affichent tels quels ; une panne donne un message générique.
 */
export async function submitPublicForm<Schema extends z.ZodType>({
  locale: rawLocale,
  schema,
  values,
  errorsNamespace,
  path,
}: PublicFormOptions<Schema>): Promise<ActionState> {
  const locale = toLocale(rawLocale);
  const input = schema.safeParse(values);
  if (!input.success) return invalidForm(input.error, locale, errorsNamespace);
  try {
    const { message } = await apiRequest("POST", path, {
      schema: messageSchema,
      body: input.data,
      clientIp: await readClientIp(),
    });
    return { ok: true, message };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.code) return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    const t = await getTranslations({ locale, namespace: "Forms" });
    return { ok: false, message: t("unavailable") };
  }
}

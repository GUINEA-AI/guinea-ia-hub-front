import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ApiError, type FieldErrors } from "@/core/api/client";
import { toLocale } from "@/i18n/locale";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "./dal";
import { SESSION_ENDED_PATH } from "./paths";
import { can, type CurrentUser, type Permission } from "./user";

/** Résultat d'une Server Action du back-office, lu par `useActionState`. */
export type ActionState = {
  ok?: boolean;
  /** Message pour la région `aria-live` : succès, ou erreur affichable telle quelle. */
  message?: string;
  /** Erreurs à afficher sous les champs, `{ startsAt: "…" }`. */
  fieldErrors?: FieldErrors;
};

export type AdminActionContext = { user: CurrentUser; locale: Locale };

function endSession(locale: Locale): never {
  return redirect({ href: SESSION_ENDED_PATH, locale });
}

/**
 * Socle des Server Actions du back-office. Une action est un point d'entrée public : la session et
 * la permission sont revérifiées, même si la page l'a déjà fait. La langue arrive en argument, liée
 * par le formulaire (`action.bind(null, locale)`), car `getLocale()` est interdit dans une action.
 *
 * - sans session, ou si l'API refuse le jeton (401), retour à la connexion ;
 * - sans la permission, un message, sans appeler l'API ;
 * - une erreur de l'API, y compris pendant la vérification de la session (API en panne : on ne
 *   déconnecte pas), devient `{ ok: false, message, fieldErrors }` : son message s'affiche tel
 *   quel s'il vient du backend, sinon un message générique (API injoignable, réponse illisible).
 *
 * Les autres exceptions, dont `redirect` et `notFound`, remontent à Next.
 *
 * `run` peut renvoyer un état enrichi (l'adresse d'une image envoyée, par exemple) : les échecs
 * gérés ici restent de simples `ActionState`.
 */
export async function adminAction<State extends ActionState = ActionState>(
  rawLocale: string,
  permission: Permission,
  run: (context: AdminActionContext) => Promise<State>,
): Promise<State | ActionState> {
  const locale = toLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: "Admin.feedback" });

  try {
    const user = (await getCurrentUser()) ?? endSession(locale);
    if (!can(user, permission)) return { ok: false, message: t("forbidden") };
    return await run({ user, locale });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) endSession(locale);
    if (!error.code) return { ok: false, message: t("unavailable") };
    return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
  }
}

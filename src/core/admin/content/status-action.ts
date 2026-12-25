import "server-only";
import { getTranslations } from "next-intl/server";
import { updateTag } from "next/cache";
import { adminAction, type ActionState } from "@/core/auth/admin-action";
import type { Permission } from "@/core/auth/user";
import { statusActionSchema, type ContentKind, type StatusAction } from "./status";

type StatusChangeOptions = {
  locale: string;
  /** Permission de publier de la ressource (`events:publish`, `news:publish`). */
  permission: Permission;
  kind: ContentKind;
  action: StatusAction;
  /** Appel de l'API : `POST /admin/<ressource>/{id}/<action>`. */
  run: (action: StatusAction) => Promise<unknown>;
  /** Tag du cache des pages publiques de la ressource. */
  cacheTag: string;
};

/**
 * Corps commun des Server Actions de changement de statut. L'action arrive du navigateur : elle est
 * revalidée avant l'appel. Le message de succès nomme le contenu (« Article publié… »).
 */
export async function changeContentStatus({
  locale,
  permission,
  kind,
  action,
  run,
  cacheTag,
}: Readonly<StatusChangeOptions>): Promise<ActionState> {
  return adminAction(locale, permission, async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
    const parsed = statusActionSchema.safeParse(action);
    if (!parsed.success) return { ok: false, message: t("unavailable") };
    await run(parsed.data);
    updateTag(cacheTag);
    return { ok: true, message: t(parsed.data, { kind }) };
  });
}

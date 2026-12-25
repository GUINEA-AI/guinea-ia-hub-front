"use server";

import { refresh } from "next/cache";
import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import type { FormSubmission } from "@/core/admin/form/admin-form";
import { pickChanges } from "@/core/admin/form/changes";
import { formAction } from "@/core/admin/form/form-action";
import { adminAction } from "@/core/auth/admin-action";
import type { ActionState } from "@/core/form/action-state";
import { redirect } from "@/i18n/navigation";
import { createRole, deleteRole, resetRole, updateRole } from "./api";
import { roleInputSchema, type RoleFormValues } from "./schema";

const ERRORS_NAMESPACE = "Admin.roles.errors";

/** Crée le rôle, puis ouvre sa page. */
export async function createRoleAction(
  locale: string,
  values: RoleFormValues,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "users:manage",
    schema: roleInputSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      const role = await createRole(input);
      return redirect({ href: adminRoutes.role(role.id), locale: context.locale });
    },
  });
}

/** Enregistre le nom, la description ou les permissions (liste complète). */
export async function updateRoleAction(
  locale: string,
  id: number,
  { values, dirty }: FormSubmission<RoleFormValues>,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "users:manage",
    schema: roleInputSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
      const changes = pickChanges(input, dirty);
      if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
      await updateRole(id, changes);
      return { ok: true, message: t("saved") };
    },
  });
}

/** Rétablit les permissions par défaut. */
export async function resetRoleAction(locale: string, id: number): Promise<ActionState> {
  return adminAction(locale, "users:manage", async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.roles" });
    await resetRole(id);
    // Les cases de la page doivent refléter les permissions rétablies.
    refresh();
    return { ok: true, message: t("resetDone") };
  });
}

/** Supprime le rôle, puis revient à la liste. */
export async function deleteRoleAction(locale: string, id: number): Promise<ActionState> {
  return adminAction(locale, "users:manage", async (context) => {
    await deleteRole(id);
    return redirect({ href: adminRoutes.roles, locale: context.locale });
  });
}

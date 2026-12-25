"use server";

import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import type { FormSubmission } from "@/core/admin/form/admin-form";
import { pickChanges } from "@/core/admin/form/changes";
import { formAction } from "@/core/admin/form/form-action";
import type { ActionState } from "@/core/form/action-state";
import { redirect } from "@/i18n/navigation";
import { createUser, updateUser } from "./api";
import {
  userCreateSchema,
  userUpdateSchema,
  type UserCreateValues,
  type UserUpdateValues,
} from "./schema";

const ERRORS_NAMESPACE = "Admin.users.errors";

/** Crée le compte, puis revient à la liste. */
export async function createUserAction(
  locale: string,
  values: UserCreateValues,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "users:manage",
    schema: userCreateSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      await createUser(input);
      return redirect({ href: adminRoutes.users, locale: context.locale });
    },
  });
}

/** Enregistre le nom, le rôle ou l'activation d'un compte. */
export async function updateUserAction(
  locale: string,
  id: string,
  { values, dirty }: FormSubmission<UserUpdateValues>,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "users:manage",
    schema: userUpdateSchema,
    values,
    errorsNamespace: ERRORS_NAMESPACE,
    run: async (input, context) => {
      const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
      const changes = pickChanges(input, dirty);
      if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
      await updateUser(id, changes);
      return { ok: true, message: t("saved") };
    },
  });
}

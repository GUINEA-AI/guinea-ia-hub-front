"use server";

import { getTranslations } from "next-intl/server";
import type { FormSubmission } from "@/core/admin/form/admin-form";
import { pickChanges } from "@/core/admin/form/changes";
import { formAction } from "@/core/admin/form/form-action";
import type { ActionState } from "@/core/form/action-state";
import { updateMembershipRequest } from "./api";
import { membershipUpdateSchema, type MembershipUpdateValues } from "./schema";

/** Enregistre le statut ou la note interne d'une demande. */
export async function updateMembershipAction(
  locale: string,
  id: string,
  { values, dirty }: FormSubmission<MembershipUpdateValues>,
): Promise<ActionState> {
  return formAction({
    locale,
    permission: "membership:manage",
    schema: membershipUpdateSchema,
    values,
    errorsNamespace: "Admin.membership.errors",
    run: async (input, context) => {
      const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
      const changes = pickChanges(input, dirty);
      if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
      await updateMembershipRequest(id, changes);
      return { ok: true, message: t("saved") };
    },
  });
}

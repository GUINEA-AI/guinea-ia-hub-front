"use server";

import { getTranslations } from "next-intl/server";
import { isMockMode } from "@/core/api/source";
import type { ActionState } from "@/core/form/action-state";
import { submitPublicForm } from "@/core/form/public-action";
import { toLocale } from "@/i18n/locale";
import { membershipInputSchema, type MembershipFormValues } from "./schema";

/** Dépose la demande d'adhésion. En données simulées, la confirmation est affichée sans envoi. */
export async function submitMembershipAction(
  locale: string,
  values: MembershipFormValues,
): Promise<ActionState> {
  if (isMockMode("membership")) {
    const parsed = membershipInputSchema.safeParse(values);
    const t = await getTranslations({ locale: toLocale(locale), namespace: "Join" });
    if (parsed.success) return { ok: true, message: t("mockSuccess") };
  }
  return submitPublicForm({
    locale,
    schema: membershipInputSchema,
    values,
    errorsNamespace: "Join.errors",
    path: "/v1/membership-requests",
  });
}

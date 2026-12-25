import "server-only";
import { getTranslations } from "next-intl/server";
import type { z } from "zod";
import type { Permission } from "@/core/auth/user";
import type { ActionState } from "@/core/form/action-state";
import type { FormSubmission } from "../form/admin-form";
import { pickChanges } from "../form/changes";
import { formAction } from "../form/form-action";
import type { ProcessingValues } from "./processing";

type ProcessRequestOptions<Schema extends z.ZodType> = {
  locale: string;
  permission: Permission;
  schema: Schema;
  submission: FormSubmission<ProcessingValues>;
  /** Appel de l'API avec les seuls champs modifiés. */
  run: (changes: Partial<z.output<Schema>>) => Promise<unknown>;
};

/** Corps commun des Server Actions de traitement d'une demande (statut, note interne). */
export async function processRequest<Schema extends z.ZodType>({
  locale,
  permission,
  schema,
  submission: { values, dirty },
  run,
}: ProcessRequestOptions<Schema>): Promise<ActionState> {
  return formAction({
    locale,
    permission,
    schema,
    values,
    errorsNamespace: "Admin.request.errors",
    run: async (input, context) => {
      const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
      const changes = pickChanges(input as object, dirty);
      if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
      await run(changes as Partial<z.output<Schema>>);
      return { ok: true, message: t("saved") };
    },
  });
}

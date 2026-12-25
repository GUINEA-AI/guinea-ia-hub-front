"use server";

import type { FormSubmission } from "@/core/admin/form/admin-form";
import type { ProcessingValues } from "@/core/admin/request/processing";
import { processRequest } from "@/core/admin/request/request-action";
import type { ActionState } from "@/core/form/action-state";
import { updateMembershipRequest } from "./api";
import { membershipUpdateSchema } from "./schema";

/** Enregistre le statut ou la note interne d'une demande. */
export async function updateMembershipAction(
  locale: string,
  id: string,
  submission: FormSubmission<ProcessingValues>,
): Promise<ActionState> {
  return processRequest({
    locale,
    permission: "membership:manage",
    schema: membershipUpdateSchema,
    submission,
    run: (changes) => updateMembershipRequest(id, changes),
  });
}

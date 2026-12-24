"use server";

import type { FormSubmission } from "@/core/admin/form/admin-form";
import type { ProcessingValues } from "@/core/admin/request/processing";
import { processRequest } from "@/core/admin/request/request-action";
import type { ActionState } from "@/core/form/action-state";
import { updateContactMessage } from "./api";
import { messageUpdateSchema } from "./schema";

/** Enregistre le statut ou la note interne d'un message. */
export async function updateMessageAction(
  locale: string,
  id: string,
  submission: FormSubmission<ProcessingValues>,
): Promise<ActionState> {
  return processRequest({
    locale,
    permission: "contact:manage",
    schema: messageUpdateSchema,
    submission,
    run: (changes) => updateContactMessage(id, changes),
  });
}

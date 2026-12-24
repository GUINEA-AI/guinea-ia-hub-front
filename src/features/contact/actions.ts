"use server";

import type { z } from "zod";
import { isMockMode } from "@/core/api/source";
import type { ActionState } from "@/core/form/action-state";
import { submitPublicForm } from "@/core/form/public-action";
import {
  contactInputSchema,
  partnershipInputSchema,
  type ContactFormValues,
  type PartnershipFormValues,
} from "./schema";

// Messages affichés en données simulées : les mêmes que ceux du backend.
const MOCK_SUCCESS = {
  "/v1/contact-messages": "Votre message a bien été envoyé.",
  "/v1/partnership-requests":
    "Votre proposition a bien été reçue. Le pôle Partenariats vous recontactera.",
} as const;

async function submit(
  locale: string,
  schema: z.ZodType,
  values: unknown,
  path: keyof typeof MOCK_SUCCESS,
): Promise<ActionState> {
  if (isMockMode("contact") && schema.safeParse(values).success) {
    return { ok: true, message: MOCK_SUCCESS[path] };
  }
  return submitPublicForm({ locale, schema, values, errorsNamespace: "Contact.errors", path });
}

/** Envoie un message de contact. */
export async function submitContactAction(
  locale: string,
  values: ContactFormValues,
): Promise<ActionState> {
  return submit(locale, contactInputSchema, values, "/v1/contact-messages");
}

/** Envoie une demande de partenariat. */
export async function submitPartnershipAction(
  locale: string,
  values: PartnershipFormValues,
): Promise<ActionState> {
  return submit(locale, partnershipInputSchema, values, "/v1/partnership-requests");
}

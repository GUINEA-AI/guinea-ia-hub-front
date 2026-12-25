"use server";

import { isMockMode } from "@/core/api/source";
import type { ActionState } from "@/core/form/action-state";
import { submitPublicForm } from "@/core/form/public-action";
import { registrationInputSchema, type RegistrationFormValues } from "./schema";

/** Message affiché en données simulées : le même que celui du backend. */
const MOCK_SUCCESS =
  "Votre inscription est enregistrée. Un e-mail de confirmation vous a été envoyé.";

/** Inscrit le visiteur à l'événement (mode « Formulaire interne »). */
export async function registerToEventAction(
  locale: string,
  slug: string,
  values: RegistrationFormValues,
): Promise<ActionState> {
  if (isMockMode("events") && registrationInputSchema.safeParse(values).success) {
    return { ok: true, message: MOCK_SUCCESS };
  }
  return submitPublicForm({
    locale,
    schema: registrationInputSchema,
    values,
    errorsNamespace: "Events.registration.errors",
    path: `/v1/events/${encodeURIComponent(slug)}/registrations`,
  });
}

import type { Messages } from "next-intl";
import { z } from "zod";
import { isoDateTimeSchema } from "@/core/api/types";
import { publicFormDefaults, publicFormShape } from "@/core/form/public-form-schema";

// Contrat du backend (guinee-ia-back/app/schemas/content/event_registration.py).

/** Clé d'un message d'erreur : sous `Events.registration.errors`, ou commun (`Forms.errors`). */
export type RegistrationErrorKey =
  keyof Messages["Events"]["registration"]["errors"] | keyof Messages["Forms"]["errors"];

/** Ancre de la section d'inscription, visée par le bouton « S'inscrire » du panneau. */
export const REGISTRATION_ANCHOR = "inscription";

/** Inscription : `POST /api/v1/events/{slug}/registrations`. */
export const registrationInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "required")
    .min(2, "nameLength" satisfies RegistrationErrorKey)
    .max(150, "nameLength"),
  email: z.string().trim().pipe(z.email("emailInvalid")),
  phone: z
    .string()
    .trim()
    .max(32, "phoneInvalid")
    .transform((value) => value || null),
  consent: z.boolean().refine(Boolean, "consentRequired"),
  ...publicFormShape,
});
export type RegistrationFormValues = z.input<typeof registrationInputSchema>;

export const registrationDefaults: RegistrationFormValues = {
  fullName: "",
  email: "",
  phone: "",
  consent: false,
  ...publicFormDefaults,
};

/** Inscrit vu par le back-office : `GET /api/v1/admin/events/{id}/registrations`. */
export const registrationSchema = z.object({
  id: z.string().min(1),
  eventId: z.string(),
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  createdAt: isoDateTimeSchema,
});
export type Registration = z.output<typeof registrationSchema>;

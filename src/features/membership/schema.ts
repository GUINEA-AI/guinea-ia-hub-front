import type { Messages } from "next-intl";
import { z } from "zod";
import { publicFormDefaults, publicFormShape } from "@/core/form/public-form-schema";
import { isoDateTimeSchema, labelEnum } from "@/core/api/types";

// Contrat du backend (guinee-ia-back/app/schemas/engagement/membership.py). Les listes (villes,
// domaines, niveaux) viennent de `GET /meta/choices` : leurs libellés partent tels quels.

/** Clé d'un message d'erreur : sous `Join.errors`, ou commun (`Forms.errors`). */
export type JoinErrorKey = keyof Messages["Join"]["errors"] | keyof Messages["Forms"]["errors"];

export const MAX_SKILLS = 500;
export const MAX_MOTIVATION = 2000;

const text = (min: number, max: number, message: JoinErrorKey) =>
  z.string().trim().min(1, "required").min(min, message).max(max, message);
const choice = z.string().min(1, "required").max(80);

/** Formulaire « Devenir membre » : `POST /api/v1/membership-requests`. */
export const membershipInputSchema = z.object({
  lastName: text(2, 80, "nameLength"),
  firstName: text(2, 80, "nameLength"),
  email: z.string().trim().pipe(z.email("emailInvalid")),
  // Le backend normalise le numéro et explique un format refusé (erreur sous le champ).
  phone: z
    .string()
    .trim()
    .max(32, "phoneInvalid")
    .transform((value) => value || null),
  city: choice,
  profession: text(2, 120, "professionLength"),
  interestDomain: choice,
  aiLevel: choice,
  skills: z
    .string()
    .trim()
    .max(MAX_SKILLS, "skillsLength")
    .transform((value) => value || null),
  motivation: text(20, MAX_MOTIVATION, "motivationLength"),
  consent: z.boolean().refine(Boolean, "consentRequired"),
  ...publicFormShape,
});

export type MembershipFormValues = z.input<typeof membershipInputSchema>;

export const membershipDefaults: MembershipFormValues = {
  lastName: "",
  firstName: "",
  email: "",
  phone: "",
  city: "",
  profession: "",
  interestDomain: "",
  aiLevel: "",
  skills: "",
  motivation: "",
  consent: false,
  ...publicFormDefaults,
};

/** Traitement d'une demande (`MembershipStatus` du backend). */
export const membershipStatusSchema = labelEnum({
  Nouvelle: "new",
  Acceptée: "accepted",
  Refusée: "rejected",
});
export type MembershipStatus = z.output<typeof membershipStatusSchema>;

/** Demande vue par le back-office : `GET /api/v1/admin/membership-requests/{id}`. */
export const membershipRequestSchema = z.object({
  id: z.string().min(1),
  lastName: z.string(),
  firstName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  city: z.string(),
  profession: z.string(),
  interestDomain: z.string(),
  aiLevel: z.string(),
  skills: z.string().nullable(),
  motivation: z.string(),
  status: membershipStatusSchema,
  internalNote: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  processedAt: isoDateTimeSchema.nullable(),
});
export type MembershipRequest = z.output<typeof membershipRequestSchema>;
export type MembershipRequestPayload = z.input<typeof membershipRequestSchema>;

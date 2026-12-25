import type { Messages } from "next-intl";
import { z } from "zod";
import { isoDateTimeSchema, labelEnum } from "@/core/api/types";
import { publicFormDefaults, publicFormShape } from "@/core/form/public-form-schema";

// Contrat du backend (guinee-ia-back/app/schemas/engagement/contact.py) : message de contact et
// demande de partenariat, reçus dans la même boîte du back-office.

/** Clé d'un message d'erreur : sous `Contact.errors`, ou commun (`Forms.errors`). */
export type ContactErrorKey =
  keyof Messages["Contact"]["errors"] | keyof Messages["Forms"]["errors"];

export const MAX_MESSAGE = 5000;

const text = (min: number, max: number, message: ContactErrorKey) =>
  z.string().trim().min(1, "required").min(min, message).max(max, message);
const email = z.string().trim().pipe(z.email("emailInvalid"));
const choice = z.string().min(1, "required").max(80);
const message = text(10, MAX_MESSAGE, "messageLength");

/** Formulaire de contact : `POST /api/v1/contact-messages`. */
export const contactInputSchema = z.object({
  fullName: text(2, 150, "nameLength"),
  email,
  subject: choice,
  message,
  ...publicFormShape,
});
export type ContactFormValues = z.input<typeof contactInputSchema>;
export const contactDefaults: ContactFormValues = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
  ...publicFormDefaults,
};

/** Demande de partenariat : `POST /api/v1/partnership-requests`. */
export const partnershipInputSchema = z.object({
  organization: text(2, 160, "organizationLength"),
  fullName: text(2, 150, "nameLength"),
  jobTitle: text(2, 120, "jobTitleLength"),
  email,
  phone: z
    .string()
    .trim()
    .max(32, "phoneInvalid")
    .transform((value) => value || null),
  partnershipType: choice,
  message,
  ...publicFormShape,
});
export type PartnershipFormValues = z.input<typeof partnershipInputSchema>;
export const partnershipDefaults: PartnershipFormValues = {
  organization: "",
  fullName: "",
  jobTitle: "",
  email: "",
  phone: "",
  partnershipType: "",
  message: "",
  ...publicFormDefaults,
};

/** Origine d'un message (`ContactKind`). */
export const messageKindSchema = labelEnum({ Contact: "contact", Partenariat: "partnership" });
export type MessageKind = z.output<typeof messageKindSchema>;

/** Traitement d'un message (`MessageStatus`). */
export const messageStatusSchema = labelEnum({
  Nouveau: "new",
  "En cours": "inProgress",
  Traité: "done",
  Archivé: "archived",
});
export type MessageStatus = z.output<typeof messageStatusSchema>;

/** Message vu par le back-office : `GET /api/v1/admin/contact-messages/{id}`. */
export const contactMessageSchema = z.object({
  id: z.string().min(1),
  kind: messageKindSchema,
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  organization: z.string().nullable(),
  jobTitle: z.string().nullable(),
  subject: z.string().nullable(),
  partnershipType: z.string().nullable(),
  message: z.string(),
  status: messageStatusSchema,
  internalNote: z.string().nullable(),
  createdAt: isoDateTimeSchema,
});
export type ContactMessage = z.output<typeof contactMessageSchema>;
export type ContactMessagePayload = z.input<typeof contactMessageSchema>;

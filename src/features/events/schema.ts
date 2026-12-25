import { z } from "zod";
import { isoDateTimeSchema, labelEnum, mediaUrlSchema } from "@/core/api/types";

// Contrat du backend (guinee-ia-back/app/schemas/content/event.py) : EventCard et EventDetail.

export const eventFormatSchema = labelEnum({
  Présentiel: "onsite",
  "En ligne": "online",
  Hybride: "hybrid",
});
export type EventFormat = z.output<typeof eventFormatSchema>;

export const registrationModeSchema = labelEnum({
  Aucune: "none",
  "Formulaire interne": "internal",
  "Lien externe": "external",
});
export type RegistrationMode = z.output<typeof registrationModeSchema>;

/** Les catégories sont affichées telles quelles : leurs libellés sont déjà ceux du site. */
export const eventCategorySchema = z.enum([
  "Atelier",
  "Webinaire",
  "Hackathon",
  "Meetup",
  "Conférence",
  "Formation",
]);
export type EventCategory = z.output<typeof eventCategorySchema>;

/** Élément des listes : `GET /api/v1/events?when=upcoming|past`. */
export const eventSummarySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().nullable(),
  coverImageUrl: mediaUrlSchema.nullable(),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema.nullable(),
  location: z.string().nullable(),
  format: eventFormatSchema,
  category: eventCategorySchema,
  registrationMode: registrationModeSchema,
  isFeatured: z.boolean(),
  /** Calculé par le backend : l'événement est terminé. */
  isPast: z.boolean(),
  /** Calculé par le backend : le bouton « S'inscrire » doit être proposé. */
  canRegister: z.boolean(),
  /** Places restantes (0 : complet) ; `null` sans limite de places. */
  remainingPlaces: z.number().int().min(0).nullable().default(null),
});
export type EventSummary = z.output<typeof eventSummarySchema>;

const speakerSchema = z.object({
  name: z.string().min(1),
  role: z.string().nullable(),
});
export type Speaker = z.output<typeof speakerSchema>;

/** Fiche complète : `GET /api/v1/events/{slug}`. */
export const eventSchema = eventSummarySchema.extend({
  /** HTML nettoyé par le backend (nh3), affichable tel quel. */
  description: z.string().nullable(),
  speakers: z.array(speakerSchema),
  organizer: z.string().min(1),
  registrationUrl: z.url().nullable(),
  capacity: z.number().int().positive().nullable(),
  publishedAt: isoDateTimeSchema.nullable(),
  metaTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
});
export type Event = z.output<typeof eventSchema>;

/** Événement tel que l'API l'envoie, avant traduction des libellés. */
export type EventPayload = z.input<typeof eventSchema>;

import { z } from "zod";
import { imageSchema, isoDateTimeSchema, statusSchema } from "@/core/api/types";

// Contrat proposé au backend en S2. Tant qu'il n'est pas validé, ce schéma fait foi.

export const eventFormatSchema = z.enum(["onsite", "online", "hybrid"]);
export type EventFormat = z.infer<typeof eventFormatSchema>;

/** Élément des listes : `GET /api/v1/events?when=upcoming|past`. */
export const eventSummarySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string(),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema,
  location: z.string().min(1),
  format: eventFormatSchema,
  category: z.string().min(1),
  cover: imageSchema.nullable(),
});
export type EventSummary = z.infer<typeof eventSummarySchema>;

/** Fiche complète : `GET /api/v1/events/{slug}`. */
export const eventSchema = eventSummarySchema.extend({
  description: z.string(),
  speakers: z.array(z.string()),
  organizer: z.string(),
  registrationUrl: z.url().nullable(),
  status: statusSchema,
});
export type Event = z.infer<typeof eventSchema>;

import type { Messages } from "next-intl";
import { z } from "zod";
import { contentStatusSchema, isoDateTimeSchema, type Status } from "@/core/api/types";
import { fromDateTimeLocal, toDateTimeLocal } from "@/lib/dates";
import {
  eventCategorySchema,
  eventFormatSchema,
  eventSchema,
  registrationModeSchema,
} from "../schema";

// Contrat du back-office (guinee-ia-back/app/schemas/content/event.py) : EventAdminOut en lecture,
// EventCreate et EventUpdate en écriture. Le backend reste juge : ses erreurs par champ
// (`details.fields`) portent les mêmes noms que les champs du formulaire.

/** Événement vu par le back-office : `GET /api/v1/admin/events/{id}`. */
export const eventAdminSchema = eventSchema.extend({
  status: contentStatusSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type EventAdmin = z.output<typeof eventAdminSchema>;
export type EventAdminPayload = z.input<typeof eventAdminSchema>;

/** Changements de statut, un endpoint chacun (`POST /admin/events/{id}/publish`…). */
export const statusActionSchema = z.enum(["publish", "unpublish", "archive", "restore"]);
export type StatusAction = z.output<typeof statusActionSchema>;

/** Les changements possibles depuis chaque statut (`CONTENT_TRANSITIONS` du backend). */
export const STATUS_ACTIONS: Record<Status, readonly StatusAction[]> = {
  draft: ["publish", "archive"],
  published: ["unpublish", "archive"],
  unpublished: ["publish", "archive"],
  archived: ["restore"],
};

/** Seul un événement jamais publié se supprime ; un événement déjà publié s'archive (409 sinon). */
export function canDelete(event: Readonly<Pick<EventAdmin, "publishedAt">>): boolean {
  return event.publishedAt === null;
}

/** Clé d'un message d'erreur : sous `Admin.events.errors`, ou commun (`Admin.form.errors`). */
export type EventErrorKey =
  keyof Messages["Admin"]["events"]["errors"] | keyof Messages["Admin"]["form"]["errors"];

export const DEFAULT_ORGANIZER = "Guinea AI";
const MAX_DURATION_MS = 31 * 86_400_000;
const MAX_CAPACITY = 100_000;
export const MAX_SPEAKERS = 30;
/** Longueurs maximales affichées par les compteurs du formulaire. */
export const MAX_LENGTHS = { summary: 300, metaTitle: 70, metaDescription: 170 } as const;
// Même règle que `ImageUrl` du backend : image téléversée (/media/…) ou adresse http(s).
const IMAGE_URL = /^(https?:\/\/[^\s"'<>()\\]+|\/media\/[^\s"'<>()\\]+)$/;
const HTTP_URL = z.url({ protocol: /^https?$/ });

/** L'adresse de couverture est acceptée par l'API (sert aussi à afficher l'aperçu). */
export function isImageUrl(url: string): boolean {
  return IMAGE_URL.test(url);
}

const issue = (message: EventErrorKey, path?: string) => ({
  code: "custom" as const,
  message,
  path: path ? [path] : undefined,
});
const nullIfEmpty = (value: string) => value || null;

const requiredText = (min: number, max: number, message: EventErrorKey) =>
  z.string().trim().min(min, message).max(max, message);
const optionalText = (max: number, message: EventErrorKey) =>
  z.string().trim().max(max, message).transform(nullIfEmpty);

const startsAtSchema = z.string().transform((value, ctx) => {
  const iso = fromDateTimeLocal(value);
  if (iso) return iso;
  ctx.addIssue(issue(value ? "dateInvalid" : "required"));
  return z.NEVER;
});

const endsAtSchema = z.string().transform((value, ctx) => {
  if (!value) return null;
  const iso = fromDateTimeLocal(value);
  if (iso) return iso;
  ctx.addIssue(issue("dateInvalid"));
  return z.NEVER;
});

const capacitySchema = z
  .string()
  .trim()
  .transform((value, ctx) => {
    if (!value) return null;
    const capacity = Number(value);
    if (Number.isInteger(capacity) && capacity >= 1 && capacity <= MAX_CAPACITY) return capacity;
    ctx.addIssue(issue("capacityRange"));
    return z.NEVER;
  });

const speakerInputSchema = z.object({
  name: requiredText(2, 120, "speakerName"),
  role: optionalText(160, "speakerRole"),
});

type Draft = {
  startsAt: string;
  endsAt: string | null;
  format: string;
  location: string | null;
  registrationMode: string;
  registrationUrl: string;
};

/** Les règles de `_check_consistency` du backend, reprises pour signaler l'erreur avant l'envoi. */
function checkConsistency(draft: Draft, ctx: z.RefinementCtx) {
  const { startsAt, endsAt, format, location, registrationMode, registrationUrl } = draft;
  const duration = endsAt ? Date.parse(endsAt) - Date.parse(startsAt) : 0;
  if (duration < 0) ctx.addIssue(issue("endsBeforeStart", "endsAt"));
  if (duration > MAX_DURATION_MS) ctx.addIssue(issue("tooLong", "endsAt"));
  if (format !== "online" && !location) ctx.addIssue(issue("locationRequired", "location"));
  if (registrationMode !== "external") return;
  if (!registrationUrl) ctx.addIssue(issue("registrationUrlRequired", "registrationUrl"));
  else if (!HTTP_URL.safeParse(registrationUrl).success) {
    ctx.addIssue(issue("urlInvalid", "registrationUrl"));
  }
}

/**
 * Formulaire d'un événement. En entrée, les valeurs des champs (textes, `datetime-local`, codes du
 * front) ; en sortie, le corps attendu par `POST` et `PATCH /admin/events` (libellés du backend,
 * dates ISO, `null` pour un champ vide). Le lien d'inscription et la capacité ne sont envoyés que
 * dans le mode qui s'en sert : un champ masqué ne doit pas bloquer l'enregistrement.
 */
export const eventInputSchema = z
  .object({
    title: requiredText(3, 160, "titleLength").regex(/[\p{L}\p{N}]/u, "titleText"),
    summary: optionalText(MAX_LENGTHS.summary, "summaryLength"),
    category: z.string().pipe(z.enum(eventCategorySchema.options, "required")),
    isFeatured: z.boolean(),
    organizer: requiredText(2, 160, "organizerLength"),
    startsAt: startsAtSchema,
    endsAt: endsAtSchema,
    format: z.enum(eventFormatSchema.codes),
    location: optionalText(200, "locationLength"),
    registrationMode: z.enum(registrationModeSchema.codes),
    registrationUrl: z.string().trim(),
    capacity: capacitySchema,
    speakers: z.array(speakerInputSchema).max(MAX_SPEAKERS, "speakersCount"),
    description: optionalText(50_000, "descriptionLength"),
    coverImageUrl: z
      .string()
      .trim()
      .max(500, "coverImageUrl")
      .refine((url) => !url || isImageUrl(url), "coverImageUrl")
      .transform(nullIfEmpty),
    metaTitle: optionalText(MAX_LENGTHS.metaTitle, "metaTitleLength"),
    metaDescription: optionalText(MAX_LENGTHS.metaDescription, "metaDescriptionLength"),
  })
  .superRefine(checkConsistency)
  .transform(({ format, registrationMode, registrationUrl, capacity, ...event }) => ({
    ...event,
    format: eventFormatSchema.labelOf(format),
    registrationMode: registrationModeSchema.labelOf(registrationMode),
    registrationUrl: registrationMode === "external" ? registrationUrl : null,
    capacity: registrationMode === "internal" ? capacity : null,
  }));

/** Valeurs des champs du formulaire. */
export type EventFormValues = z.input<typeof eventInputSchema>;
/** Corps envoyé à l'API. */
export type EventInput = z.output<typeof eventInputSchema>;

/** Valeurs du formulaire : vides pour un nouvel événement, celles de l'événement sinon. */
export function toEventFormValues(event?: EventAdmin): EventFormValues {
  return {
    title: event?.title ?? "",
    summary: event?.summary ?? "",
    category: event?.category ?? "",
    isFeatured: event?.isFeatured ?? false,
    organizer: event?.organizer ?? DEFAULT_ORGANIZER,
    startsAt: event ? toDateTimeLocal(event.startsAt) : "",
    endsAt: event?.endsAt ? toDateTimeLocal(event.endsAt) : "",
    format: event?.format ?? "onsite",
    location: event?.location ?? "",
    registrationMode: event?.registrationMode ?? "none",
    registrationUrl: event?.registrationUrl ?? "",
    capacity: event?.capacity?.toString() ?? "",
    speakers: event?.speakers.map(({ name, role }) => ({ name, role: role ?? "" })) ?? [],
    description: event?.description ?? "",
    coverImageUrl: event?.coverImageUrl ?? "",
    metaTitle: event?.metaTitle ?? "",
    metaDescription: event?.metaDescription ?? "",
  };
}

// Changer de mode d'inscription change ce qui est envoyé pour le lien et la capacité.
const LINKED_FIELDS: Partial<Record<string, readonly (keyof EventInput)[]>> = {
  registrationMode: ["registrationUrl", "capacity"],
};

/**
 * Le corps d'un `PATCH` : seulement les champs modifiés (`dirtyFields` du formulaire), pour ne pas
 * écraser ce qu'un autre membre de l'équipe a changé entre-temps.
 */
export function pickChanges(input: EventInput, dirty: readonly string[]): Partial<EventInput> {
  const keys = new Set(dirty.flatMap((key) => [key, ...(LINKED_FIELDS[key] ?? [])]));
  return Object.fromEntries(Object.entries(input).filter(([key]) => keys.has(key)));
}

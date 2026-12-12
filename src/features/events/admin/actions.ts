"use server";

import { updateTag } from "next/cache";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import type { FieldErrors } from "@/core/api/client";
import { adminAction, type ActionState } from "@/core/auth/admin-action";
import { redirect } from "@/i18n/navigation";
import { EVENTS_CACHE_TAG } from "../api";
import { changeEventStatus, createEvent, deleteEvent, updateEvent } from "./api";
import {
  eventInputSchema,
  pickChanges,
  statusActionSchema,
  type EventErrorKey,
  type EventFormValues,
  type StatusAction,
} from "./schema";

// Une Server Action par opération. Chacune est un point d'entrée public : `adminAction` revérifie la
// session et la permission, et le formulaire est validé de nouveau ici. La langue est liée par le
// formulaire (`action.bind(null, locale)`), comme pour `login`.

/**
 * Formulaire refusé côté serveur (le navigateur l'avait pourtant validé) : un message par champ, au
 * format des noms de `react-hook-form` (`speakers.0.name`).
 */
async function invalidForm(error: z.ZodError, locale: Locale): Promise<ActionState> {
  const t = await getTranslations({ locale, namespace: "Admin" });
  const fieldErrors: FieldErrors = {};
  for (const { path, message } of error.issues) {
    const key = `events.errors.${message}` as `events.errors.${EventErrorKey}`;
    fieldErrors[path.join(".")] ??= t.has(key) ? t(key) : t("events.errors.invalid");
  }
  return { ok: false, message: t("feedback.invalid"), fieldErrors };
}

/** Crée l'événement en brouillon, puis ouvre sa page. */
export async function createEventAction(
  locale: string,
  _state: ActionState,
  values: EventFormValues,
): Promise<ActionState> {
  return adminAction(locale, "events:write", async (context) => {
    const input = eventInputSchema.safeParse(values);
    if (!input.success) return invalidForm(input.error, context.locale);
    const event = await createEvent(input.data);
    updateTag(EVENTS_CACHE_TAG);
    return redirect({ href: adminRoutes.event(event.id), locale: context.locale });
  });
}

const dirtySchema = z.array(z.string()).catch([]);

/** Enregistre les champs modifiés (`dirty` : leurs noms, d'après `dirtyFields`). */
export async function updateEventAction(
  locale: string,
  id: string,
  _state: ActionState,
  { values, dirty }: { values: EventFormValues; dirty: readonly string[] },
): Promise<ActionState> {
  return adminAction(locale, "events:write", async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
    const input = eventInputSchema.safeParse(values);
    if (!input.success) return invalidForm(input.error, context.locale);
    const changes = pickChanges(input.data, dirtySchema.parse(dirty));
    if (Object.keys(changes).length === 0) return { ok: true, message: t("unchanged") };
    await updateEvent(id, changes);
    updateTag(EVENTS_CACHE_TAG);
    return { ok: true, message: t("saved") };
  });
}

/**
 * Publie, dépublie, archive ou remet en brouillon. Le bouton lie la langue, l'id et l'action :
 * l'état précédent que passe `useActionState` ne sert pas.
 */
export async function changeEventStatusAction(
  locale: string,
  id: string,
  action: StatusAction,
): Promise<ActionState> {
  return adminAction(locale, "events:publish", async (context) => {
    const t = await getTranslations({ locale: context.locale, namespace: "Admin.feedback" });
    const parsed = statusActionSchema.safeParse(action);
    if (!parsed.success) return { ok: false, message: t("unavailable") };
    await changeEventStatus(id, parsed.data);
    updateTag(EVENTS_CACHE_TAG);
    return { ok: true, message: t(parsed.data) };
  });
}

/** Supprime un brouillon jamais publié, puis revient à la liste. */
export async function deleteEventAction(locale: string, id: string): Promise<ActionState> {
  return adminAction(locale, "events:write", async (context) => {
    await deleteEvent(id);
    updateTag(EVENTS_CACHE_TAG);
    return redirect({ href: adminRoutes.events, locale: context.locale });
  });
}

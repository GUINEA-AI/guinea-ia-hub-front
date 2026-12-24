import "server-only";
import { ApiError, type ApiFile } from "@/core/api/client";
import {
  contentStatusSchema,
  pageQuery,
  paginatedSchema,
  type Paginated,
  type Status,
} from "@/core/api/types";
import { authorizedDownload, authorizedRequest } from "@/core/auth/dal";
import { registrationSchema, type Registration } from "../registration/schema";
import type { EventPeriod } from "../period";
import type { EventCategory } from "../schema";
import { ADMIN_PAGE_SIZE } from "./query";
import type { StatusAction } from "@/core/admin/content/status";
import { eventAdminSchema, type EventAdmin, type EventInput } from "./schema";

// Événements du back-office : appels authentifiés, jamais mis en cache, depuis le serveur Next.

const BASE_PATH = "/v1/admin/events";

const eventPath = (id: string) => `${BASE_PATH}/${encodeURIComponent(id)}`;

export type AdminEventFilters = {
  q?: string;
  status?: Status;
  category?: EventCategory;
  when?: EventPeriod;
  page?: number;
};

/** Une page d'événements de tous statuts, filtrée. */
export async function listAdminEvents({
  q,
  status,
  category,
  when,
  page = 1,
}: AdminEventFilters = {}): Promise<Paginated<EventAdmin>> {
  const query = new URLSearchParams(pageQuery(page, ADMIN_PAGE_SIZE));
  if (q) query.set("q", q);
  if (status) query.set("status", contentStatusSchema.labelOf(status));
  if (category) query.set("category", category);
  if (when) query.set("when", when);
  return authorizedRequest("GET", `${BASE_PATH}?${query}`, {
    schema: paginatedSchema(eventAdminSchema),
  });
}

/** Un événement, quel que soit son statut, ou `null` si l'identifiant est inconnu. */
export async function getAdminEvent(id: string): Promise<EventAdmin | null> {
  try {
    return await authorizedRequest("GET", eventPath(id), { schema: eventAdminSchema });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Crée l'événement, toujours en brouillon. */
export async function createEvent(input: EventInput): Promise<EventAdmin> {
  return authorizedRequest("POST", BASE_PATH, { schema: eventAdminSchema, body: input });
}

/** Modifie seulement les champs envoyés. */
export async function updateEvent(id: string, changes: Partial<EventInput>): Promise<EventAdmin> {
  return authorizedRequest("PATCH", eventPath(id), { schema: eventAdminSchema, body: changes });
}

/** Supprime un événement jamais publié (409 sinon). */
export async function deleteEvent(id: string): Promise<void> {
  await authorizedRequest("DELETE", eventPath(id));
}

/** Publie, dépublie, archive ou remet en brouillon. */
export async function changeEventStatus(id: string, action: StatusAction): Promise<EventAdmin> {
  return authorizedRequest("POST", `${eventPath(id)}/${action}`, { schema: eventAdminSchema });
}

/** Une page des inscrits d'un événement. */
export async function listRegistrations(id: string, page = 1): Promise<Paginated<Registration>> {
  return authorizedRequest(
    "GET",
    `${eventPath(id)}/registrations?${pageQuery(page, ADMIN_PAGE_SIZE)}`,
    {
      schema: paginatedSchema(registrationSchema),
    },
  );
}

/** Export CSV des inscrits (tracé dans le journal du backend). */
export async function exportRegistrations(id: string): Promise<ApiFile> {
  return authorizedDownload(`${eventPath(id)}/registrations/export`);
}

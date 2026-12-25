import "server-only";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { ApiError } from "@/core/api/client";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { authorizedRequest } from "@/core/auth/dal";
import {
  contactMessageSchema,
  messageKindSchema,
  messageStatusSchema,
  type ContactMessage,
} from "../schema";
import type { AdminMessagesQuery } from "./query";
import type { MessageUpdate } from "./schema";

// Messages de contact et de partenariat du back-office : appels authentifiés, jamais mis en cache.

const BASE_PATH = "/v1/admin/contact-messages";
const messagePath = (id: string) => `${BASE_PATH}/${encodeURIComponent(id)}`;

/** Une page de messages, filtrée. */
export async function listContactMessages({
  q,
  status,
  kind,
  page = 1,
}: Partial<AdminMessagesQuery> = {}): Promise<Paginated<ContactMessage>> {
  const query = new URLSearchParams(pageQuery(page, ADMIN_PAGE_SIZE));
  if (q) query.set("q", q);
  if (kind) query.set("kind", messageKindSchema.labelOf(kind));
  if (status) query.set("status", messageStatusSchema.labelOf(status));
  return authorizedRequest("GET", `${BASE_PATH}?${query}`, {
    schema: paginatedSchema(contactMessageSchema),
  });
}

/** Un message, ou `null` si l'identifiant est inconnu. */
export async function getContactMessage(id: string): Promise<ContactMessage | null> {
  try {
    return await authorizedRequest("GET", messagePath(id), { schema: contactMessageSchema });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Change le statut ou la note interne. */
export async function updateContactMessage(
  id: string,
  changes: Partial<MessageUpdate>,
): Promise<ContactMessage> {
  return authorizedRequest("PATCH", messagePath(id), {
    schema: contactMessageSchema,
    body: changes,
  });
}

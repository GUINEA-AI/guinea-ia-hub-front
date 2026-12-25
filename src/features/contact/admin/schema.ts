import { processingSchema } from "@/core/admin/request/processing";
import { messageStatusSchema } from "../schema";

/** Traitement d'un message : `PATCH /admin/contact-messages/{id}` (libellé du statut). */
export const messageUpdateSchema = processingSchema(messageStatusSchema);
export type MessageUpdate = ReturnType<typeof messageUpdateSchema.parse>;

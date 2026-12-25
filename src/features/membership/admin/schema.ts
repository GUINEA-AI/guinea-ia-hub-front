import { processingSchema } from "@/core/admin/request/processing";
import { membershipStatusSchema } from "../schema";

/** Traitement d'une demande : `PATCH /admin/membership-requests/{id}` (libellé du statut). */
export const membershipUpdateSchema = processingSchema(membershipStatusSchema);
export type MembershipUpdate = ReturnType<typeof membershipUpdateSchema.parse>;

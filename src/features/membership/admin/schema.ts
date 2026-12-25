import type { Messages } from "next-intl";
import { z } from "zod";
import { membershipStatusSchema, type MembershipRequest } from "../schema";

/** Clé d'un message d'erreur : sous `Admin.membership.errors`, ou commun (`Forms.errors`). */
export type MembershipErrorKey =
  keyof Messages["Admin"]["membership"]["errors"] | keyof Messages["Forms"]["errors"];

export const MAX_NOTE = 1000;

/** Traitement d'une demande : `PATCH /admin/membership-requests/{id}` (libellé du statut). */
export const membershipUpdateSchema = z.object({
  status: z.enum(membershipStatusSchema.codes).transform(membershipStatusSchema.labelOf),
  internalNote: z
    .string()
    .trim()
    .max(MAX_NOTE, "noteLength" satisfies MembershipErrorKey)
    .transform((value) => value || null),
});
export type MembershipUpdateValues = z.input<typeof membershipUpdateSchema>;
export type MembershipUpdate = z.output<typeof membershipUpdateSchema>;

export function toMembershipUpdateValues(request: MembershipRequest): MembershipUpdateValues {
  return { status: request.status, internalNote: request.internalNote ?? "" };
}

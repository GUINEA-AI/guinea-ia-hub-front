import { z } from "zod";
import { isoDateTimeSchema } from "@/core/api/types";

// Journal d'audit (guinee-ia-back/app/schemas/common/user.py, AuditLogOut) : `audit:read`.

/** Niveaux d'une entrée (`AuditLevel` du backend), affichés tels quels. */
export const AUDIT_LEVELS = ["Info", "Avertissement", "Critique"] as const;
export type AuditLevel = (typeof AUDIT_LEVELS)[number];

export const auditEntrySchema = z.object({
  id: z.string(),
  at: isoDateTimeSchema,
  actor: z.string(),
  action: z.string(),
  module: z.string(),
  resource: z.string().nullable(),
  result: z.string(),
  level: z.string(),
  ipAddress: z.string().nullable(),
});
export type AuditEntry = z.output<typeof auditEntrySchema>;

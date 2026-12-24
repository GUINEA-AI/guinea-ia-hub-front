import { z } from "zod";

// Traitement d'une demande reçue (adhésion, message) : un statut et une note interne pour l'équipe.
// Même contrat pour toutes : `PATCH …/{id}` avec `status` (libellé du backend) et `internalNote`.

export const MAX_NOTE = 1000;

type StatusEnum = z.ZodType<string, string> & {
  codes: readonly [string, ...string[]];
  labelOf: (code: never) => string;
};

/** Schéma du formulaire de traitement, pour les statuts d'une ressource (`labelEnum`). */
export function processingSchema<Status extends StatusEnum>(status: Status) {
  return z.object({
    status: z.enum(status.codes).transform((code) => status.labelOf(code as never)),
    internalNote: z
      .string()
      .trim()
      .max(MAX_NOTE, "noteLength")
      .transform((value) => value || null),
  });
}

export type ProcessingValues = { status: string; internalNote: string };

/** Valeurs du formulaire : celles de la demande. */
export function toProcessingValues(
  request: Readonly<{ status: string; internalNote: string | null }>,
): ProcessingValues {
  return { status: request.status, internalNote: request.internalNote ?? "" };
}

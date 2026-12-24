import { z } from "zod";

/** Noms des champs modifiés envoyés par le formulaire (`dirtyFields`) ; illisibles → aucun. */
export const dirtySchema = z.array(z.string()).catch([]);

/**
 * Le corps d'un `PATCH` : seulement les champs modifiés, pour ne pas écraser ce qu'un autre membre
 * de l'équipe a changé entre-temps. `linked` ajoute les champs que la modification d'un autre
 * change aussi (le mode d'inscription d'un événement change le lien et la capacité envoyés).
 */
export function pickChanges<Input extends object>(
  input: Input,
  dirty: unknown,
  linked: Readonly<Partial<Record<string, readonly string[]>>> = {},
): Partial<Input> {
  const keys = new Set(dirtySchema.parse(dirty).flatMap((key) => [key, ...(linked[key] ?? [])]));
  return Object.fromEntries(
    Object.entries(input).filter(([key]) => keys.has(key)),
  ) as Partial<Input>;
}

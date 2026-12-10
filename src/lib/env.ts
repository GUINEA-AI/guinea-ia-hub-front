import { z } from "zod";
import { modules, type ModuleId } from "@/config/modules";

const MODULE_IDS = Object.keys(modules) as [ModuleId, ...ModuleId[]];

/** `*` simule tous les modules ; une liste vide n'en simule aucun. */
export const ALL_MODULES = "*";

// « events,news » → ["events", "news"]. Un nom inconnu bloque le démarrage plutôt que d'être ignoré.
const mockModulesSchema = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.enum([ALL_MODULES, ...MODULE_IDS])));

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_API_URL: z.url(),
  MOCK_MODULES: mockModulesSchema,
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Readonly<Record<string, string | undefined>>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Variables d'environnement invalides :\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env = parseEnv({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  MOCK_MODULES: process.env.MOCK_MODULES,
});

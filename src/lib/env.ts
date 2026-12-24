import { z } from "zod";
import { modules, type ModuleId } from "@/config/modules";
import { publicEnvSchema } from "./public-env";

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

// Nombre de proxys de confiance devant Next (Nginx, hébergeur), qui ajoutent chacun l'adresse qu'ils
// voient à la fin de X-Forwarded-For. Next garde tel quel un en-tête envoyé par le client : seules les
// adresses ajoutées par ces proxys sont fiables. 0 = Next exposé directement, aucune n'est fiable.
const trustedProxyCountSchema = z
  .string()
  .regex(/^\d+$/, "nombre entier attendu")
  .transform(Number)
  .pipe(z.number().int().max(5));

// Serveur uniquement : le navigateur n'a que les variables publiques (`lib/public-env.ts`).
const envSchema = publicEnvSchema
  .extend({
    MOCK_MODULES: mockModulesSchema,
    TRUSTED_PROXY_COUNT: trustedProxyCountSchema,
  })
  .refine(
    (env) => env.NEXT_PUBLIC_CAPTCHA_PROVIDER === "none" || env.NEXT_PUBLIC_CAPTCHA_SITE_KEY !== "",
    { path: ["NEXT_PUBLIC_CAPTCHA_SITE_KEY"], message: "clé de site requise avec un captcha" },
  );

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
  NEXT_PUBLIC_CAPTCHA_PROVIDER: process.env.NEXT_PUBLIC_CAPTCHA_PROVIDER || undefined,
  NEXT_PUBLIC_CAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY || undefined,
  MOCK_MODULES: process.env.MOCK_MODULES,
  TRUSTED_PROXY_COUNT: process.env.TRUSTED_PROXY_COUNT,
});

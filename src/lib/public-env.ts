import { z } from "zod";

// Variables publiques, lisibles aussi dans le navigateur. Les variables serveur (`lib/env.ts`) n'y
// existent pas : un composant client ne doit importer que ce module.

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_API_URL: z.url(),
  /** Captcha des formulaires publics : le même que `CAPTCHA_PROVIDER` du backend. */
  NEXT_PUBLIC_CAPTCHA_PROVIDER: z.enum(["none", "turnstile", "hcaptcha"]).default("none"),
  /** Clé de site (publique) du captcha. La clé secrète reste sur le backend. */
  NEXT_PUBLIC_CAPTCHA_SITE_KEY: z.string().default(""),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Adresse publique du site : `NEXT_PUBLIC_SITE_URL` si elle est donnée, sinon l'adresse de
 * production que Vercel fournit lui-même, sinon le serveur local. Sert aux liens absolus (aperçus
 * de partage, données structurées).
 */
export function resolveSiteUrl(
  explicit: string | undefined,
  vercelHost: string | undefined,
): string {
  if (explicit) return explicit;
  if (vercelHost) return `https://${vercelHost}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
);

// Next remplace chaque `process.env.NEXT_PUBLIC_…` écrit en toutes lettres par sa valeur au build.
// Une valeur invalide est signalée au démarrage du serveur, par `lib/env.ts`.
export const publicEnv: PublicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_CAPTCHA_PROVIDER: process.env.NEXT_PUBLIC_CAPTCHA_PROVIDER || undefined,
  NEXT_PUBLIC_CAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY || undefined,
});

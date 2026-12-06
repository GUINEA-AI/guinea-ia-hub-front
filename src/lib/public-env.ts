import { z } from "zod";

// Variables publiques, lisibles aussi dans le navigateur. Les variables serveur (`lib/env.ts`) n'y
// existent pas : un composant client ne doit importer que ce module.

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_API_URL: z.url(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

// Next remplace chaque `process.env.NEXT_PUBLIC_…` écrit en toutes lettres par sa valeur au build.
// Une valeur invalide est signalée au démarrage du serveur, par `lib/env.ts`.
export const publicEnv: PublicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

import { env } from "@/lib/env";

/** Seul point de bascule entre les données simulées et l'API (variable USE_MOCKS). */
export function isMockMode(): boolean {
  return env.USE_MOCKS;
}

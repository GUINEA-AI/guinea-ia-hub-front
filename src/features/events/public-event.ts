import { apiUrl } from "@/core/api/client";

/** `/evenements/<slug>` (chemin sans la langue, comme le reste du proxy) : la fiche publique. */
const PUBLIC_EVENT_PATH = /^\/evenements\/([^/]+)\/?$/;

/**
 * Slug de la fiche publique demandée, ou `null` pour toute autre adresse (`/evenements`,
 * back-office, page statique…).
 */
export function publicEventSlug(pathname: string): string | null {
  const match = PUBLIC_EVENT_PATH.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/** Au-delà, on laisse la page se rendre : une fiche lente vaut mieux qu'une fiche annoncée absente. */
const EXISTENCE_TIMEOUT_MS = 2000;

/**
 * L'API ne sert que les événements publiés : un 404 signifie que la fiche est absente (brouillon,
 * archivé, slug inconnu). Une panne ou un délai dépassé ne conclut rien (`false`) : la page
 * affichera son état d'erreur plutôt qu'un 404 trompeur.
 *
 * Sert au proxy. Avec Cache Components, la page envoie sa coquille avant de savoir si l'événement
 * existe, et `notFound()` ne peut plus changer le statut HTTP (voir `md/semaine-4…`, section 5).
 */
export async function isPublicEventMissing(slug: string): Promise<boolean> {
  try {
    const response = await fetch(apiUrl(`/v1/events/${encodeURIComponent(slug)}`), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(EXISTENCE_TIMEOUT_MS),
    });
    // Le corps ne sert pas : on le jette au lieu de le lire.
    await response.body?.cancel();
    return response.status === 404;
  } catch {
    return false;
  }
}

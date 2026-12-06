// Chemins du back-office, sans la langue (`/admin/evenements`) : next-intl l'ajoute à la navigation.

export const ADMIN_HOME = "/admin";
export const LOGIN_PATH = "/admin/connexion";
/** Paramètre de la page de connexion qui garde la page demandée. */
export const NEXT_PARAM = "suite";
/**
 * Page de connexion après un refus de la session par l'API (`/auth/me` en 401 alors que le jeton
 * n'a pas expiré) : le proxy efface les cookies, qu'un composant serveur ne peut pas modifier.
 * Sans ça, le proxy, qui ne lit que la date d'expiration, renverrait vers le back-office en boucle.
 */
export const SESSION_PARAM = "session";
export const SESSION_ENDED = "expiree";
export const SESSION_ENDED_PATH = `${LOGIN_PATH}?${SESSION_PARAM}=${SESSION_ENDED}`;

const LOCALE_PREFIX = /^\/[a-z]{2}(?=\/|$)/;

/** `/fr/admin/evenements` → `/admin/evenements`. */
export function withoutLocale(pathname: string): string {
  return pathname.replace(LOCALE_PREFIX, "") || "/";
}

export function isAdminPath(path: string): boolean {
  return path === ADMIN_HOME || path.startsWith(`${ADMIN_HOME}/`);
}

export function isLoginPath(path: string): boolean {
  return path === LOGIN_PATH;
}

/**
 * Page où revenir après la connexion. Seul un chemin interne du back-office est accepté : un
 * `?suite=https://…` ou `//site.example` renverrait sinon le visiteur hors du site.
 */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return ADMIN_HOME;
  }
  return isAdminPath(value) && !isLoginPath(value) ? value : ADMIN_HOME;
}

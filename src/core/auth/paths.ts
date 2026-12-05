// Chemins du back-office, sans la langue (`/admin/evenements`) : next-intl l'ajoute à la navigation.

export const ADMIN_HOME = "/admin";
export const LOGIN_PATH = "/admin/connexion";
/** Paramètre de la page de connexion qui garde la page demandée. */
export const NEXT_PARAM = "suite";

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

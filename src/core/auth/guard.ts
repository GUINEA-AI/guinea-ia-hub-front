import { isAdminPath, isLoginPath } from "./paths";
import { isTokenUsable, type SessionTokens } from "./tokens";

/**
 * Ce que le proxy fait d'une requête :
 * - `pass` : laisser passer ;
 * - `refresh` : renouveler le jeton d'accès avec le jeton de rafraîchissement, puis laisser passer ;
 * - `login` : renvoyer vers la page de connexion ;
 * - `home` : déjà connecté sur la page de connexion, renvoyer vers le back-office ;
 * - `end` : la DAL signale que l'API a refusé la session (`sessionEnded`) : effacer les cookies et
 *   afficher la page de connexion.
 *
 * Vérification optimiste : seule la date d'expiration est lue. La DAL fait valider le jeton par le
 * backend avant toute donnée.
 */
export type GuardDecision = "pass" | "refresh" | "login" | "home" | "end";

export function guardAdmin(
  path: string,
  tokens: SessionTokens,
  nowMs: number,
  sessionEnded = false,
): GuardDecision {
  if (!isAdminPath(path)) return "pass";
  const hasAccess = isTokenUsable(tokens.access, nowMs);
  if (isLoginPath(path)) {
    if (sessionEnded) return "end";
    return hasAccess ? "home" : "pass";
  }
  if (hasAccess) return "pass";
  return isTokenUsable(tokens.refresh, nowMs) ? "refresh" : "login";
}

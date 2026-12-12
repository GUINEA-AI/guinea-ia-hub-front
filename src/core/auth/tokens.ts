import { z } from "zod";

// Jetons du backend (JWT) gardés dans des cookies httpOnly : le JavaScript du navigateur ne les voit
// jamais. Ce fichier ne dépend pas de Next, pour servir à la fois au proxy et aux Server Actions.

export const ACCESS_COOKIE = "gia_access";
export const REFRESH_COOKIE = "gia_refresh";

/** Réponse de `POST /auth/login` et `POST /auth/refresh`. */
export const tokenResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresIn: z.number().int().positive(),
});
export type TokenResponse = z.infer<typeof tokenResponseSchema>;

export type SessionTokens = { access?: string; refresh?: string };

const payloadSchema = z.object({ exp: z.number() });

/**
 * Date d'expiration d'un JWT (`exp`, en secondes), lue sans vérifier la signature : elle sert
 * seulement à décider quand rafraîchir. Le backend reste seul juge de la validité du jeton.
 */
export function tokenExpiry(token: string): number | null {
  const [, payload] = token.split(".");
  if (!payload) return null;
  try {
    const json = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    const result = payloadSchema.safeParse(JSON.parse(json));
    return result.success ? result.data.exp : null;
  } catch {
    return null;
  }
}

/** Marge avant l'expiration : un jeton qui expire dans moins de 30 s est déjà considéré expiré. */
const EXPIRY_MARGIN_SECONDS = 30;

export function isTokenUsable(token: string | undefined, nowMs: number): token is string {
  if (!token) return false;
  const exp = tokenExpiry(token);
  return exp !== null && exp - EXPIRY_MARGIN_SECONDS > nowMs / 1000;
}

export type SessionCookie = {
  name: string;
  value: string;
  options: {
    httpOnly: true;
    secure: boolean;
    sameSite: "lax";
    path: "/";
    maxAge: number;
  };
};

function cookie(name: string, value: string, maxAge: number): SessionCookie {
  return {
    name,
    value,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.max(0, Math.floor(maxAge)),
    },
  };
}

/**
 * Les deux cookies à poser après une connexion ou un rafraîchissement. Le cookie d'accès vit
 * `expiresIn` secondes ; celui de rafraîchissement jusqu'à l'expiration de son jeton (7 jours).
 */
export function sessionCookies(tokens: TokenResponse, nowMs: number): SessionCookie[] {
  const refreshExp = tokenExpiry(tokens.refreshToken);
  const refreshMaxAge = refreshExp === null ? tokens.expiresIn : refreshExp - nowMs / 1000;
  return [
    cookie(ACCESS_COOKIE, tokens.accessToken, tokens.expiresIn),
    cookie(REFRESH_COOKIE, tokens.refreshToken, refreshMaxAge),
  ];
}

/**
 * IP du visiteur, transmise au backend pour ses quotas et son journal d'audit.
 *
 * Le début de `X-Forwarded-For` est écrit par le client : un attaquant peut y mettre n'importe quelle
 * adresse à chaque essai. Chaque proxy de confiance ajoute à la fin l'adresse qu'il voit, donc l'IP
 * fiable est celle ajoutée par le proxy le plus extérieur : la `trustedProxies`-ième en partant de la
 * fin. Sans proxy de confiance, ou avec moins d'adresses que de proxys, rien n'est fiable : `undefined`.
 */
export function clientIpFrom(
  forwardedFor: string | null,
  trustedProxies: number,
): string | undefined {
  if (trustedProxies < 1 || !forwardedFor) return undefined;
  const hops = forwardedFor
    .split(",")
    .map((hop) => hop.trim())
    .filter(Boolean);
  return hops.at(-trustedProxies);
}

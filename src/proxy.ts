import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { apiRequest } from "@/core/api/client";
import { isMockMode } from "@/core/api/source";
import { guardAdmin } from "@/core/auth/guard";
import {
  ADMIN_HOME,
  LOGIN_PATH,
  NEXT_PARAM,
  SESSION_ENDED,
  SESSION_PARAM,
  withoutLocale,
} from "@/core/auth/paths";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clientIpFrom,
  sessionCookies,
  tokenResponseSchema,
} from "@/core/auth/tokens";
import { isPublicEventMissing, publicEventSlug } from "@/features/events/public-event";
import { toLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import { env } from "@/lib/env";

const intlMiddleware = createMiddleware(routing);

function redirectTo(request: NextRequest, path: string, next?: string): NextResponse {
  const locale = toLocale(request.nextUrl.pathname.split("/")[1]);
  const url = new URL(`/${locale}${path}`, request.url);
  if (next) url.searchParams.set(NEXT_PARAM, next);
  return NextResponse.redirect(url);
}

function withoutSession<T extends NextResponse>(response: T): T {
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}

function redirectToLogin(request: NextRequest, path: string): NextResponse {
  return withoutSession(redirectTo(request, LOGIN_PATH, `${path}${request.nextUrl.search}`));
}

/**
 * Jeton d'accès expiré : on le renouvelle, puis on transmet les nouveaux cookies à la fois au
 * navigateur (Set-Cookie) et à la page de cette requête (en-tête Cookie réécrit).
 */
async function refreshSession(request: NextRequest, path: string): Promise<NextResponse> {
  try {
    const tokens = await apiRequest("POST", "/v1/auth/refresh", {
      schema: tokenResponseSchema,
      body: { refreshToken: request.cookies.get(REFRESH_COOKIE)?.value },
      clientIp: clientIpFrom(request.headers.get("x-forwarded-for"), env.TRUSTED_PROXY_COUNT),
    });
    const cookies = sessionCookies(tokens, Date.now());
    for (const { name, value } of cookies) request.cookies.set(name, value);

    const response = NextResponse.next({ request: { headers: new Headers(request.headers) } });
    for (const { name, value, options } of cookies) response.cookies.set(name, value, options);
    return response;
  } catch {
    return redirectToLogin(request, path);
  }
}

/**
 * Fiche publique absente (`/fr/evenements/<slug>`) : la réponse doit partir avant le rendu, sinon
 * la coquille déjà envoyée fige le statut à 200 (Cache Components). On réécrit vers une adresse
 * qu'aucune route ne peut servir : Next rend `not-found.tsx` avec un vrai 404, et l'URL du
 * navigateur ne change pas.
 */
async function notFoundPublicEvent(
  request: NextRequest,
  path: string,
): Promise<NextResponse | null> {
  const slug = publicEventSlug(path);
  // Données simulées, ou requête du routeur de Next : la page affiche elle-même « Page
  // introuvable », seul le statut du document compte.
  if (!slug || isMockMode("events") || !isDocumentRequest(request)) return null;
  if (!(await isPublicEventMissing(slug))) return null;

  const locale = toLocale(request.nextUrl.pathname.split("/")[1]);
  return NextResponse.rewrite(new URL(`/${locale}/_introuvable`, request.url));
}

/**
 * Chargement d'un document (visite, lien partagé, robot) : `Sec-Fetch-Dest: document`, ou absent
 * (curl, robots, navigateurs anciens). Le routeur de Next envoie `empty` pour ses préchargements et
 * ses navigations client, qu'une réécriture transformerait en aller-retour inutile.
 */
function isDocumentRequest(request: NextRequest): boolean {
  const destination = request.headers.get("sec-fetch-dest");
  return destination === null || destination === "document";
}

export default async function proxy(request: NextRequest) {
  const path = withoutLocale(request.nextUrl.pathname);
  const tokens = {
    access: request.cookies.get(ACCESS_COOKIE)?.value,
    refresh: request.cookies.get(REFRESH_COOKIE)?.value,
  };

  const sessionEnded = request.nextUrl.searchParams.get(SESSION_PARAM) === SESSION_ENDED;

  switch (guardAdmin(path, tokens, Date.now(), sessionEnded)) {
    case "login":
      return redirectToLogin(request, path);
    case "end":
      return withoutSession(intlMiddleware(request));
    case "home":
      return redirectTo(request, ADMIN_HOME);
    case "refresh":
      return refreshSession(request, path);
    default: {
      const missing = await notFoundPublicEvent(request, path);
      return missing ?? intlMiddleware(request);
    }
  }
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};

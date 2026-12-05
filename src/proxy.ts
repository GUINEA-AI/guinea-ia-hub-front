import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { apiRequest } from "@/core/api/client";
import { guardAdmin } from "@/core/auth/guard";
import { ADMIN_HOME, LOGIN_PATH, NEXT_PARAM, withoutLocale } from "@/core/auth/paths";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clientIpFrom,
  sessionCookies,
  tokenResponseSchema,
} from "@/core/auth/tokens";
import { routing } from "@/i18n/routing";
import { env } from "@/lib/env";

const intlMiddleware = createMiddleware(routing);

function localeOf(pathname: string): string {
  const segment = pathname.split("/")[1];
  return routing.locales.find((locale) => locale === segment) ?? routing.defaultLocale;
}

function redirectTo(request: NextRequest, path: string, next?: string): NextResponse {
  const url = new URL(`/${localeOf(request.nextUrl.pathname)}${path}`, request.url);
  if (next) url.searchParams.set(NEXT_PARAM, next);
  return NextResponse.redirect(url);
}

function redirectToLogin(request: NextRequest, path: string): NextResponse {
  const response = redirectTo(request, LOGIN_PATH, `${path}${request.nextUrl.search}`);
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  return response;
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

export default async function proxy(request: NextRequest) {
  const path = withoutLocale(request.nextUrl.pathname);
  const tokens = {
    access: request.cookies.get(ACCESS_COOKIE)?.value,
    refresh: request.cookies.get(REFRESH_COOKIE)?.value,
  };

  switch (guardAdmin(path, tokens, Date.now())) {
    case "login":
      return redirectToLogin(request, path);
    case "home":
      return redirectTo(request, ADMIN_HOME);
    case "refresh":
      return refreshSession(request, path);
    default:
      return intlMiddleware(request);
  }
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};

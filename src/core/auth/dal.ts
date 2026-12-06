import { getLocale } from "next-intl/server";
import { cache } from "react";
import type { z } from "zod";
import { ApiError, apiRequest, type HttpMethod } from "@/core/api/client";
import { redirect } from "@/i18n/navigation";
import { LOGIN_PATH, SESSION_ENDED_PATH } from "./paths";
import { readClientIp, readTokens } from "./session";
import { can, currentUserSchema, type CurrentUser, type Permission } from "./user";

// Couche d'accès aux données du back-office : la seule à lire la session. Le proxy ne fait qu'une
// vérification optimiste ; ici, c'est le backend qui valide le jeton (`GET /auth/me`).

/** Utilisateur connecté, ou `null`. Un seul appel à `/auth/me` par rendu (React `cache`). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const { access } = await readTokens();
  if (!access) return null;
  try {
    return await apiRequest("GET", "/v1/auth/me", {
      schema: currentUserSchema,
      token: access,
      clientIp: await readClientIp(),
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

async function redirectToLogin(href: string = LOGIN_PATH): Promise<never> {
  return redirect({ href, locale: await getLocale() });
}

/**
 * L'utilisateur connecté ; sinon, redirection vers la page de connexion. Le proxy a déjà écarté les
 * visiteurs sans jeton utilisable : ici, c'est l'API qui refuse le jeton (compte désactivé, base
 * réinitialisée). `SESSION_ENDED_PATH` fait effacer les cookies par le proxy.
 */
export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirectToLogin(SESSION_ENDED_PATH);
}

/** Indique si l'utilisateur connecté a la permission (faux sans session). */
export async function hasPermission(permission: Permission): Promise<boolean> {
  const user = await getCurrentUser();
  return user !== null && can(user, permission);
}

/** Appel authentifié au backend avec le jeton de la session et l'IP du visiteur. */
export async function authorizedRequest<T extends z.ZodType>(
  method: HttpMethod,
  path: string,
  options: { schema: T; body?: unknown },
): Promise<z.infer<T>>;
export async function authorizedRequest(
  method: HttpMethod,
  path: string,
  options?: { body?: unknown },
): Promise<void>;
export async function authorizedRequest(
  method: HttpMethod,
  path: string,
  options: { schema?: z.ZodType; body?: unknown } = {},
): Promise<unknown> {
  const { access } = await readTokens();
  if (!access) return redirectToLogin();
  const clientIp = await readClientIp();
  const { schema, body } = options;
  return schema
    ? apiRequest(method, path, { schema, body, token: access, clientIp })
    : apiRequest(method, path, { body, token: access, clientIp });
}

import { getLocale } from "next-intl/server";
import { cache } from "react";
import type { z } from "zod";
import {
  ApiError,
  apiDownload,
  apiRequest,
  type ApiFile,
  type HttpMethod,
} from "@/core/api/client";
import { redirect } from "@/i18n/navigation";
import { SESSION_ENDED_PATH } from "./paths";
import { readClientIp, readTokens } from "./session";
import { can, currentUserSchema, type CurrentUser, type Permission } from "./user";

/** Code de l'ApiError levée sans jeton, le même que celui du backend pour un 401. */
const NO_SESSION = "authentification_requise";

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

/**
 * L'utilisateur connecté ; sinon, redirection vers la page de connexion. Le proxy a déjà écarté les
 * visiteurs sans jeton utilisable : ici, c'est l'API qui refuse le jeton (compte désactivé, base
 * réinitialisée). `SESSION_ENDED_PATH` fait effacer les cookies par le proxy.
 * Pour le rendu seulement : une Server Action passe par `adminAction` (`getLocale` y est interdit).
 */
export async function requireUser(): Promise<CurrentUser> {
  return (
    (await getCurrentUser()) ?? redirect({ href: SESSION_ENDED_PATH, locale: await getLocale() })
  );
}

/**
 * L'utilisateur connecté s'il a la permission, sinon `null` : la page affiche alors
 * `AdminForbidden` (`forbidden()` demanderait `experimental.authInterrupts`).
 */
export async function requirePermission(permission: Permission): Promise<CurrentUser | null> {
  const user = await requireUser();
  return can(user, permission) ? user : null;
}

/**
 * Appel authentifié au backend avec le jeton de la session et l'IP du visiteur. Sans jeton, une
 * ApiError 401, traitée comme un refus du backend (`adminAction` renvoie vers la connexion).
 */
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
  if (!access) {
    throw new ApiError(`${method} ${path} : session absente`, 401, { code: NO_SESSION });
  }
  const clientIp = await readClientIp();
  const { schema, body } = options;
  return schema
    ? apiRequest(method, path, { schema, body, token: access, clientIp })
    : apiRequest(method, path, { body, token: access, clientIp });
}

/** Télécharge un export de l'API avec la session de l'équipe (même règles que `authorizedRequest`). */
export async function authorizedDownload(path: string): Promise<ApiFile> {
  const { access } = await readTokens();
  if (!access) throw new ApiError(`GET ${path} : session absente`, 401, { code: NO_SESSION });
  return apiDownload(path, { token: access, clientIp: await readClientIp() });
}

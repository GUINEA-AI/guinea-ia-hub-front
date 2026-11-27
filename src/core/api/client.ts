import type { z } from "zod";
import { env } from "@/lib/env";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "ApiError";
    this.status = status;
  }
}

function apiUrl(path: string): string {
  const base = env.NEXT_PUBLIC_API_URL.endsWith("/")
    ? env.NEXT_PUBLIC_API_URL.slice(0, -1)
    : env.NEXT_PUBLIC_API_URL;
  return `${base}${path}`;
}

/** GET sur l'API, réponse validée par `schema`. Toute erreur (réseau, HTTP, JSON, schéma) devient une ApiError. */
export async function apiGet<T extends z.ZodType>(path: string, schema: T): Promise<z.infer<T>> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), { headers: { Accept: "application/json" } });
  } catch (error) {
    throw new ApiError(`GET ${path} : API injoignable`, undefined, { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(`GET ${path} : HTTP ${response.status}`, response.status);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    throw new ApiError(`GET ${path} : réponse non JSON`, response.status, { cause: error });
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(`GET ${path} : réponse invalide`, response.status, { cause: result.error });
  }
  return result.data;
}

/** Comme apiGet, mais une 404 renvoie `null` (fiche introuvable). */
export async function apiGetOrNull<T extends z.ZodType>(
  path: string,
  schema: T,
): Promise<z.infer<T> | null> {
  try {
    return await apiGet(path, schema);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

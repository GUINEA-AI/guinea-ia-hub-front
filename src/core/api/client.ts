import { z } from "zod";
import { env } from "@/lib/env";

/** Messages d'erreur par champ, `{ startsAt: "La fin doit être postérieure au début." }`. */
export type FieldErrors = Record<string, string>;

type ApiErrorOptions = ErrorOptions & { code?: string; fieldErrors?: FieldErrors };

export class ApiError extends Error {
  readonly status?: number;
  /** Code stable du backend (`authentification_requise`, `conflit`…), quand il en envoie un. */
  readonly code?: string;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status?: number, options: ApiErrorOptions = {}) {
    const { code, fieldErrors = {}, ...errorOptions } = options;
    super(message, errorOptions);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

/** Adresse complète d'un chemin de l'API (`/v1/events` → `http://…/api/v1/events`). */
export function apiUrl(path: string): string {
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

// Enveloppe d'erreur du backend : { error: { code, message, details } }. Les règles métier mettent
// leurs champs dans `details.fields`, la validation Pydantic dans `details.errors`.
const errorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z
      .object({
        fields: z.record(z.string(), z.string()).optional(),
        errors: z
          .array(z.object({ field: z.string().nullable().optional(), msg: z.string() }))
          .optional(),
      })
      .optional(),
  }),
});

function fieldErrorsOf(details: z.infer<typeof errorEnvelopeSchema>["error"]["details"]) {
  const fieldErrors: FieldErrors = { ...details?.fields };
  for (const { field, msg } of details?.errors ?? []) {
    if (field && !(field in fieldErrors)) fieldErrors[field] = msg;
  }
  return fieldErrors;
}

async function errorFromResponse(label: string, response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const envelope = errorEnvelopeSchema.safeParse(body);
  if (!envelope.success) return new ApiError(`${label} : HTTP ${response.status}`, response.status);
  const { code, message, details } = envelope.data.error;
  return new ApiError(message, response.status, { code, fieldErrors: fieldErrorsOf(details) });
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = {
  body?: unknown;
  /** Jeton d'accès du back-office, envoyé en `Authorization: Bearer`. */
  token?: string;
  /** IP du visiteur : le backend s'en sert pour ses quotas et son journal d'audit. */
  clientIp?: string;
};

/**
 * Appel non mis en cache, pour le back-office. Une erreur HTTP devient une ApiError qui porte le
 * message et le code du backend, et les erreurs par champ. Sans `schema`, la réponse est ignorée
 * (204 d'une suppression).
 */
export async function apiRequest<T extends z.ZodType>(
  method: HttpMethod,
  path: string,
  options: RequestOptions & { schema: T },
): Promise<z.infer<T>>;
export async function apiRequest(
  method: HttpMethod,
  path: string,
  options?: RequestOptions,
): Promise<void>;
export async function apiRequest(
  method: HttpMethod,
  path: string,
  { schema, body, token, clientIp }: RequestOptions & { schema?: z.ZodType } = {},
): Promise<unknown> {
  const label = `${method} ${path}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  // Un FormData (envoi de fichier) part tel quel : fetch pose lui-même l'en-tête multipart.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (clientIp) headers["X-Forwarded-For"] = clientIp;

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: isForm || body === undefined ? body : JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    throw new ApiError(`${label} : API injoignable`, undefined, { cause: error });
  }

  if (!response.ok) throw await errorFromResponse(label, response);
  if (!schema) return;

  const result = schema.safeParse(await response.json().catch(() => undefined));
  if (!result.success) {
    throw new ApiError(`${label} : réponse invalide`, response.status, { cause: result.error });
  }
  return result.data;
}

/** Fichier renvoyé par l'API (export CSV) : son nom et son contenu, tels quels. */
export type ApiFile = { filename: string; contentType: string; content: string };

const FILENAME = /filename="([^"]+)"/;

/** Télécharge un fichier de l'API (export), avec le jeton de l'équipe. */
export async function apiDownload(
  path: string,
  { token, clientIp }: Pick<RequestOptions, "token" | "clientIp">,
): Promise<ApiFile> {
  const label = `GET ${path}`;
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (clientIp) headers["X-Forwarded-For"] = clientIp;
  let response: Response;
  try {
    response = await fetch(apiUrl(path), { headers, cache: "no-store" });
  } catch (error) {
    throw new ApiError(`${label} : API injoignable`, undefined, { cause: error });
  }
  if (!response.ok) throw await errorFromResponse(label, response);
  const disposition = response.headers.get("Content-Disposition") ?? "";
  return {
    filename: FILENAME.exec(disposition)?.[1] ?? "export.csv",
    contentType: response.headers.get("Content-Type") ?? "text/csv; charset=utf-8",
    content: await response.text(),
  };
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

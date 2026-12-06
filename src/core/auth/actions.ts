"use server";

import { z } from "zod";
import { ApiError, apiRequest } from "@/core/api/client";
import { toLocale } from "@/i18n/locale";
import { redirect } from "@/i18n/navigation";
import { LOGIN_PATH, NEXT_PARAM, safeNextPath } from "./paths";
import { clearTokens, readClientIp, saveTokens } from "./session";
import { tokenResponseSchema } from "./tokens";

export type LoginError =
  "invalidInput" | "invalidCredentials" | "locked" | "tooMany" | "unavailable";
export type LoginState = { error?: LoginError; email?: string };

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

const ERRORS_BY_STATUS: Record<number, LoginError> = {
  401: "invalidCredentials",
  422: "invalidInput",
  423: "locked",
  429: "tooMany",
};

function loginError(error: unknown): LoginError {
  if (error instanceof ApiError && error.status !== undefined) {
    return ERRORS_BY_STATUS[error.status] ?? "unavailable";
  }
  return "unavailable";
}

// `getLocale()` lit `next/root-params`, qui n'est pas disponible dans une Server Action (Next 16.5) :
// le formulaire lie sa langue à l'action (`login.bind(null, locale)`), et l'action la vérifie.

/** Connexion au back-office : les jetons de l'API vont dans des cookies httpOnly. */
export async function login(
  locale: string,
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = credentialsSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: "invalidInput", email };

  try {
    const tokens = await apiRequest("POST", "/v1/auth/login", {
      schema: tokenResponseSchema,
      body: parsed.data,
      clientIp: await readClientIp(),
    });
    await saveTokens(tokens);
  } catch (error) {
    return { error: loginError(error), email };
  }

  return redirect({ href: safeNextPath(formData.get(NEXT_PARAM)), locale: toLocale(locale) });
}

/** Déconnexion : les cookies sont effacés. Les jetons expirent d'eux-mêmes côté backend. */
export async function logout(locale: string): Promise<void> {
  await clearTokens();
  redirect({ href: LOGIN_PATH, locale: toLocale(locale) });
}

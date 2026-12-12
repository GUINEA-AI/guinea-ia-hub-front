import { cookies, headers } from "next/headers";
import { env } from "@/lib/env";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clientIpFrom,
  sessionCookies,
  type SessionTokens,
  type TokenResponse,
} from "./tokens";

// Lecture et écriture des cookies de session côté serveur. L'écriture n'est possible que depuis une
// Server Action ou un Route Handler ; le proxy pose ses propres cookies (src/proxy.ts).

export async function readTokens(): Promise<SessionTokens> {
  const store = await cookies();
  return { access: store.get(ACCESS_COOKIE)?.value, refresh: store.get(REFRESH_COOKIE)?.value };
}

export async function saveTokens(tokens: TokenResponse): Promise<void> {
  const store = await cookies();
  for (const { name, value, options } of sessionCookies(tokens, Date.now())) {
    store.set(name, value, options);
  }
}

export async function clearTokens(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/** IP du visiteur, à transmettre au backend pour ses quotas et son journal d'audit. */
export async function readClientIp(): Promise<string | undefined> {
  return clientIpFrom((await headers()).get("x-forwarded-for"), env.TRUSTED_PROXY_COUNT);
}

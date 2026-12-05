import type { CurrentUser } from "@/core/auth/user";

/** IP d'un visiteur, dans la plage réservée à la documentation (RFC 5737). */
export const VISITOR_IP = "203.0.113.7";
/** IP d'un proxy intermédiaire, même plage. */
export const PROXY_IP = "198.51.100.1";

/** JWT factice (signature non vérifiée) qui expire à `expMs`. */
export function makeJwt(expMs: number): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `${encode({ alg: "HS256" })}.${encode({ sub: "u1", exp: Math.floor(expMs / 1000) })}.signature`;
}

export function makeUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: "u1",
    email: "editeur@guinea-ia.org",
    fullName: "Aïssatou Diallo",
    role: "Éditeur",
    permissions: ["dashboard:read", "events:read", "events:write", "events:publish"],
    ...overrides,
  };
}

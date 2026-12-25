import { z } from "zod";

/** Permissions du backend (`app/core/permissions.py`) dont le front a besoin. */
export const PERMISSIONS = [
  "dashboard:read",
  "media:upload",
  "site:manage",
  "events:read",
  "events:write",
  "events:publish",
  "registrations:read",
  "news:read",
  "news:write",
  "news:publish",
  "membership:read",
  "membership:manage",
  "contact:read",
  "contact:manage",
  "personal-data:export",
  "users:manage",
  "audit:read",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** Profil renvoyé par `GET /auth/me`, réduit à ce que l'interface affiche ou vérifie. */
export const currentUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: z.string(),
  permissions: z.array(z.string()),
});
export type CurrentUser = z.infer<typeof currentUserSchema>;

/** Le front masque ce que l'utilisateur ne peut pas faire ; l'API, elle, refuse (403). */
export function can(user: Pick<CurrentUser, "permissions">, permission: Permission): boolean {
  return user.permissions.includes(permission);
}
